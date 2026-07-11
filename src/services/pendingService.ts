import { PendingStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";
import { AnswerClassification } from "@/services/classificationService";
import { createHistoryEvent } from "@/services/historyService";
import { createActionPlanForPending } from "@/services/actionPlanService";

type PendingClient = Prisma.TransactionClient | typeof prisma;

type CreatePendingFromClassificationInput = {
  companyId: string;
  employeeId: string;
  deliveryId?: string;
  answerId?: string;
  conversationId?: string;
  answerValue: string;
  classification: AnswerClassification;
};

function addHours(date: Date, hours: number) {
  const next = new Date(date.getTime());
  next.setHours(next.getHours() + hours);
  return next;
}

export async function createPendingFromClassification(
  input: CreatePendingFromClassificationInput,
  client: PendingClient = prisma,
) {
  if (!input.classification.shouldCreatePending || !input.classification.pendingType) {
    return null;
  }

  const existingPending = await client.pendingItem.findFirst({
    where: {
      companyId: input.companyId,
      deliveryId: input.deliveryId,
      type: input.classification.pendingType,
      status: {
        in: [PendingStatus.OPEN, PendingStatus.IN_PROGRESS],
      },
    },
  });

  if (existingPending) {
    return existingPending;
  }

  const pending = await client.pendingItem.create({
    data: {
        companyId: input.companyId,
        employeeId: input.employeeId,
        deliveryId: input.deliveryId,
      type: input.classification.pendingType,
      status: PendingStatus.OPEN,
      priority: input.classification.priority,
      description: `${input.classification.summary} Resposta: "${input.answerValue}"`,
      dueAt: input.classification.recommendedDueAt ?? addHours(new Date(), input.classification.priority === "CRITICAL" ? 2 : 24),
    },
  });

  await createHistoryEvent(
    {
      companyId: input.companyId,
      deliveryId: input.deliveryId,
      answerId: input.answerId,
      pendingId: pending.id,
      conversationId: input.conversationId,
      type: "PENDING_CREATED",
      title: "Pendência criada",
      description: pending.description,
      metadata: {
        pendingType: pending.type,
        priority: pending.priority,
        subcategory: input.classification.subcategory,
        suggestedResponsible: input.classification.suggestedResponsible,
      },
    },
    client,
  );

  await createActionPlanForPending(
    {
      companyId: input.companyId,
      employeeId: input.employeeId,
      pendingId: pending.id,
      conversationId: input.conversationId,
      title: `Tratar ${input.classification.subcategory ?? input.classification.category}`,
      description: pending.description,
      responsible: input.classification.suggestedResponsible,
      dueAt: pending.dueAt,
    },
    client,
  );

  return pending;
}

export async function listPendings() {
  const company = await getCurrentCompany();
  if (!company) return [];

  return prisma.pendingItem.findMany({
    where: { companyId: company.id },
    include: {
      employee: true,
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 50,
  });
}

export async function resolvePending(pendingId: string) {
  const company = await getCurrentCompany();
  if (!company) {
    throw new Error("Nenhuma empresa encontrada.");
  }

  return prisma.$transaction(async (tx) => {
    const pending = await tx.pendingItem.update({
      where: {
        id: pendingId,
      },
      data: {
        status: PendingStatus.RESOLVED,
        resolvedAt: new Date(),
      },
    });

    await createHistoryEvent(
      {
        companyId: company.id,
        deliveryId: pending.deliveryId ?? undefined,
        pendingId: pending.id,
        type: "PENDING_RESOLVED",
        title: "Pendência resolvida",
        description: pending.description,
        metadata: {
          pendingType: pending.type,
          priority: pending.priority,
        },
      },
      tx,
    );

    return pending;
  });
}

export async function cancelPending(pendingId: string) {
  const company = await getCurrentCompany();
  if (!company) {
    throw new Error("Nenhuma empresa encontrada.");
  }

  return prisma.$transaction(async (tx) => {
    const pending = await tx.pendingItem.update({
      where: {
        id: pendingId,
      },
      data: {
        status: PendingStatus.CANCELED,
      },
    });

    await createHistoryEvent(
      {
        companyId: company.id,
        deliveryId: pending.deliveryId ?? undefined,
        pendingId: pending.id,
        type: "PENDING_CANCELED",
        title: "Pendência cancelada",
        description: pending.description,
        metadata: {
          pendingType: pending.type,
          priority: pending.priority,
        },
      },
      tx,
    );

    return pending;
  });
}
