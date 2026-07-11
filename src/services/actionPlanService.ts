import { ActionPlanStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createHistoryEvent } from "@/services/historyService";

type ActionPlanClient = Prisma.TransactionClient | typeof prisma;

type CreateActionPlanForPendingInput = {
  companyId: string;
  employeeId: string;
  pendingId: string;
  conversationId?: string;
  title: string;
  description: string;
  responsible: string;
  dueAt?: Date | null;
};

export async function createActionPlanForPending(input: CreateActionPlanForPendingInput, client: ActionPlanClient = prisma) {
  const existingPlan = await client.actionPlan.findFirst({
    where: {
      pendingId: input.pendingId,
      status: {
        in: [ActionPlanStatus.OPEN, ActionPlanStatus.IN_PROGRESS],
      },
    },
  });

  if (existingPlan) {
    return existingPlan;
  }

  const actionPlan = await client.actionPlan.create({
    data: {
      companyId: input.companyId,
      employeeId: input.employeeId,
      pendingId: input.pendingId,
      conversationId: input.conversationId,
      title: input.title,
      description: input.description,
      responsible: input.responsible,
      dueAt: input.dueAt,
    },
  });

  await createHistoryEvent(
    {
      companyId: input.companyId,
      pendingId: input.pendingId,
      conversationId: input.conversationId,
      type: "ACTION_PLAN_CREATED",
      title: "Plano de ação criado",
      description: actionPlan.title,
      metadata: {
        actionPlanId: actionPlan.id,
        responsible: actionPlan.responsible,
        dueAt: actionPlan.dueAt?.toISOString(),
      },
    },
    client,
  );

  return actionPlan;
}

export async function completeActionPlan(actionPlanId: string, evidenceNotes: string) {
  const notes = evidenceNotes.trim();

  if (notes.length < 3) {
    throw new Error("Informe uma evidência ou observação de conclusão.");
  }

  return prisma.$transaction(async (tx) => {
    const actionPlan = await tx.actionPlan.update({
      where: { id: actionPlanId },
      data: {
        status: ActionPlanStatus.DONE,
        evidenceNotes: notes,
        completedAt: new Date(),
      },
    });

    await createHistoryEvent(
      {
        companyId: actionPlan.companyId,
        pendingId: actionPlan.pendingId ?? undefined,
        conversationId: actionPlan.conversationId ?? undefined,
        type: "ACTION_PLAN_UPDATED",
        title: "Plano de ação concluído",
        description: notes,
        metadata: {
          actionPlanId: actionPlan.id,
          responsible: actionPlan.responsible,
        },
      },
      tx,
    );

    return actionPlan;
  });
}

