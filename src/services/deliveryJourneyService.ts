import {
  ConversationStatus,
  DeliveryStatus,
  PendingStatus,
  WhatsAppExternalStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";

export type JourneyDeliveryStatus = "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED";
export type JourneyConclusionType = "NONE" | "COMPLIANT" | "HUMAN_PENDING" | "HUMAN_RESOLVED";

type StatusInput = {
  status: DeliveryStatus;
  externalStatus: WhatsAppExternalStatus | null;
};

type ConclusionDeliveryInput = {
  answer: { receivedAt: Date; isCritical: boolean } | null;
  pendingItems: Array<{ status: PendingStatus; resolvedAt: Date | null }>;
};

type ConclusionConversationInput = {
  status: ConversationStatus;
  resolvedAt: Date | null;
  updatedAt: Date;
};

export function resolveJourneyDeliveryStatus(deliveries: StatusInput[]): JourneyDeliveryStatus {
  if (deliveries.some((item) => item.status === "FAILED" || item.externalStatus === "FAILED")) return "FAILED";
  if (deliveries.length > 0 && deliveries.every((item) => item.externalStatus === "READ")) return "READ";
  if (
    deliveries.length > 0 &&
    deliveries.every((item) => item.externalStatus === "READ" || item.externalStatus === "DELIVERED")
  ) return "DELIVERED";
  if (deliveries.length > 0 && deliveries.every((item) => item.externalStatus === "QUEUED")) return "QUEUED";
  return "SENT";
}

export function resolveJourneyConclusion(
  deliveries: ConclusionDeliveryInput[],
  conversations: ConclusionConversationInput[],
) {
  const resolvedConversation = conversations
    .filter((item) => item.status === "RESOLVED" && item.resolvedAt)
    .sort((a, b) => b.resolvedAt!.getTime() - a.resolvedAt!.getTime())[0];

  if (resolvedConversation?.resolvedAt) {
    return { type: "HUMAN_RESOLVED" as const, completedAt: resolvedConversation.resolvedAt };
  }

  const hasOpenConversation = conversations.some((item) =>
    ["OPEN", "WAITING_TECHNICIAN", "WAITING_EMPLOYEE"].includes(item.status),
  );
  const hasOpenPending = deliveries.some((item) =>
    item.pendingItems.some((pending) => pending.status === "OPEN" || pending.status === "IN_PROGRESS"),
  );
  const hasCriticalAnswer = deliveries.some((item) => item.answer?.isCritical);

  if (hasOpenConversation || hasOpenPending || hasCriticalAnswer) {
    return { type: "HUMAN_PENDING" as const, completedAt: null };
  }

  if (deliveries.length > 0 && deliveries.every((item) => item.answer)) {
    const completedAt = new Date(Math.max(...deliveries.map((item) => item.answer!.receivedAt.getTime())));
    return { type: "COMPLIANT" as const, completedAt };
  }

  return { type: "NONE" as const, completedAt: null };
}

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export async function listTodayInteractionJourneys() {
  const company = await getCurrentCompany();
  if (!company) return [];

  const { start, end } = getTodayRange();
  const [deliveries, conversations] = await Promise.all([
    prisma.messageDelivery.findMany({
      where: { companyId: company.id, createdAt: { gte: start, lt: end } },
      include: { employee: true, question: true, answer: true, pendingItems: true },
      orderBy: [{ employee: { name: "asc" } }, { createdAt: "asc" }],
    }),
    prisma.conversation.findMany({
      where: {
        companyId: company.id,
        OR: [
          { createdAt: { gte: start, lt: end } },
          { lastMessageAt: { gte: start, lt: end } },
          { resolvedAt: { gte: start, lt: end } },
          { status: { in: ["OPEN", "WAITING_TECHNICIAN", "WAITING_EMPLOYEE"] } },
        ],
      },
      orderBy: { lastMessageAt: "desc" },
    }),
  ]);

  const byEmployee = new Map<string, typeof deliveries>();
  for (const delivery of deliveries) {
    const group = byEmployee.get(delivery.employeeId) ?? [];
    group.push(delivery);
    byEmployee.set(delivery.employeeId, group);
  }

  return Array.from(byEmployee.values()).map((group) => {
    const employee = group[0].employee;
    const employeeConversations = conversations.filter((item) => item.employeeId === employee.id);
    const conversation = employeeConversations[0];
    const conclusion = resolveJourneyConclusion(group, employeeConversations);
    const providerError = group.find((item) => item.providerError)?.providerError ?? null;

    return {
      id: `${employee.id}:${start.toISOString()}`,
      employeeName: employee.name,
      department: employee.department,
      flowTitle: group.length === 1 ? group[0].question.title : `Fluxo diário (${group.length} perguntas)`,
      deliveryStatus: resolveJourneyDeliveryStatus(group),
      conclusion,
      providerError,
      actionHref: conversation ? `/inbox?conversationId=${conversation.id}` : "/inbox",
      hasConversation: Boolean(conversation),
    };
  });
}
