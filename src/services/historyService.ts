import { HistoryEventType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";

type HistoryClient = Prisma.TransactionClient | typeof prisma;

type CreateHistoryEventInput = {
  companyId: string;
  deliveryId?: string;
  answerId?: string;
  pendingId?: string;
  conversationId?: string;
  type: HistoryEventType;
  title: string;
  description: string;
  metadata?: Prisma.InputJsonValue;
};

export async function createHistoryEvent(input: CreateHistoryEventInput, client: HistoryClient = prisma) {
  return client.historyEvent.create({
    data: {
      companyId: input.companyId,
      deliveryId: input.deliveryId,
      answerId: input.answerId,
      pendingId: input.pendingId,
      conversationId: input.conversationId,
      type: input.type,
      title: input.title,
      description: input.description,
      metadata: input.metadata,
    },
  });
}

export async function listLatestHistoryEvents(limit = 10) {
  const company = await getCurrentCompany();
  if (!company) return [];

  return prisma.historyEvent.findMany({
    where: {
      companyId: company.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
  });
}
