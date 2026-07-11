import { AnswerSource, DeliveryStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { classifyAnswer } from "@/services/classificationService";
import { createHistoryEvent } from "@/services/historyService";
import { createPendingFromClassification } from "@/services/pendingService";
import { getCurrentCompany } from "@/services/companyService";

type RegisterAnswerInput = {
  deliveryId: string;
  value: string;
  source?: AnswerSource;
};

export async function registerAnswer(input: RegisterAnswerInput) {
  const value = input.value.trim();

  if (value.length < 1) {
    throw new Error("Informe uma resposta.");
  }

  const delivery = await prisma.messageDelivery.findUnique({
    where: {
      id: input.deliveryId,
    },
    include: {
      answer: true,
      employee: true,
      question: true,
    },
  });

  if (!delivery) {
    throw new Error("Envio não encontrado.");
  }

  if (delivery.answer) {
    throw new Error("Este envio já possui uma resposta registrada.");
  }

  const classification = classifyAnswer(value, {
    department: delivery.employee.department,
    defaultResponsible: "Técnico de Segurança",
  });
  const receivedAt = new Date();

  return prisma.$transaction(async (tx) => {
    const answer = await tx.answer.create({
      data: {
        deliveryId: delivery.id,
        employeeId: delivery.employeeId,
        questionId: delivery.questionId,
        value,
        source: input.source ?? AnswerSource.TEST,
        category: classification.category,
        classificationType: classification.classificationType,
        priority: classification.priority,
        isCritical: classification.isCritical,
        receivedAt,
      },
    });

    await tx.messageDelivery.update({
      where: {
        id: delivery.id,
      },
      data: {
        status: DeliveryStatus.ANSWERED,
      },
    });

    await tx.classificationResult.create({
      data: {
        companyId: delivery.companyId,
        employeeId: delivery.employeeId,
        answerId: answer.id,
        category: classification.category,
        subcategory: classification.subcategory,
        criticality: classification.criticality,
        department: classification.department,
        suggestedResponsible: classification.suggestedResponsible,
        recommendedDueAt: classification.recommendedDueAt,
        shouldCreatePending: classification.shouldCreatePending,
        explanation: classification.explanation,
      },
    });

    await createHistoryEvent(
      {
        companyId: delivery.companyId,
        deliveryId: delivery.id,
        answerId: answer.id,
        type: "ANSWER_RECEIVED",
        title: "Resposta recebida",
        description: `${delivery.employee.name} respondeu: "${value}"`,
        metadata: {
          source: answer.source,
        },
      },
      tx,
    );

    await createHistoryEvent(
      {
        companyId: delivery.companyId,
        deliveryId: delivery.id,
        answerId: answer.id,
        type: "ANSWER_CLASSIFIED",
        title: "Resposta classificada",
        description: classification.summary,
        metadata: {
          category: classification.category,
          subcategory: classification.subcategory,
          criticality: classification.criticality,
          isCritical: classification.isCritical,
          recommendedDueAt: classification.recommendedDueAt?.toISOString(),
          suggestedResponsible: classification.suggestedResponsible,
        },
      },
      tx,
    );

    const pending = await createPendingFromClassification(
      {
        companyId: delivery.companyId,
        employeeId: delivery.employeeId,
        deliveryId: delivery.id,
        answerId: answer.id,
        answerValue: value,
        classification,
      },
      tx,
    );

    return {
      answer,
      classification,
      pending,
    };
  });
}

export async function listAnswers() {
  const company = await getCurrentCompany();
  if (!company) return [];

  return prisma.answer.findMany({
    where: {
      employee: {
        companyId: company.id,
      },
    },
    include: {
      employee: true,
      question: true,
    },
    orderBy: { receivedAt: "desc" },
    take: 50,
  });
}

export async function listOpenDeliveriesForAnswer() {
  const company = await getCurrentCompany();
  if (!company) return [];

  return prisma.messageDelivery.findMany({
    where: {
      companyId: company.id,
      status: {
        in: [DeliveryStatus.PENDING, DeliveryStatus.SENT],
      },
    },
    include: {
      employee: true,
      question: true,
    },
    orderBy: [{ createdAt: "desc" }, { employee: { name: "asc" } }],
    take: 20,
  });
}
