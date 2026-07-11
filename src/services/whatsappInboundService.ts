import { AnswerSource, ConversationStatus, DeliveryStatus, MessageDirection, MessageSource, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { classifyAnswer } from "@/services/classificationService";
import { createHistoryEvent } from "@/services/historyService";
import { createPendingFromClassification } from "@/services/pendingService";
import type { NormalizedWhatsAppEvent, NormalizedWhatsAppInboundMessage, NormalizedWhatsAppStatus } from "@/services/whatsapp/metaWebhook";

type InboundClient = Prisma.TransactionClient | typeof prisma;

async function findCompanyForWebhook(phoneNumberId: string | undefined, client: InboundClient) {
  if (phoneNumberId) {
    const mappedCompany = await client.company.findFirst({
      where: { whatsappPhoneNumberId: phoneNumberId },
    });
    if (mappedCompany) return mappedCompany;
  }

  const companies = await client.company.findMany({
    take: 2,
    orderBy: { createdAt: "asc" },
  });

  return companies.length === 1 ? companies[0] : null;
}

async function markWebhookEvent(
  event: NormalizedWhatsAppEvent,
  status: "PROCESSED" | "IGNORED" | "FAILED",
  safeSummary: string,
  client: InboundClient,
  companyId?: string,
) {
  return client.whatsAppWebhookEvent.update({
    where: { externalEventId: event.externalEventId },
    data: {
      companyId,
      status,
      safeSummary,
      processedAt: new Date(),
    },
  });
}

async function ensureWebhookEvent(event: NormalizedWhatsAppEvent, client: InboundClient) {
  const existing = await client.whatsAppWebhookEvent.findUnique({
    where: { externalEventId: event.externalEventId },
  });

  if (existing) {
    return { duplicate: true };
  }

  await client.whatsAppWebhookEvent.create({
    data: {
      provider: "META",
      externalEventId: event.externalEventId,
      eventType: event.kind,
      fromPhone: event.kind === "message" ? event.from : undefined,
      fromPhoneNormalized: event.kind === "message" ? event.fromNormalized : undefined,
      externalMessageId: event.externalMessageId,
      status: "RECEIVED",
    },
  });

  return { duplicate: false };
}

async function findEmployeeByPhone(companyId: string, normalizedPhone: string | undefined, rawPhone: string, client: InboundClient) {
  return client.employee.findFirst({
    where: {
      companyId,
      OR: [
        normalizedPhone ? { phoneNormalized: normalizedPhone } : undefined,
        { phone: rawPhone },
        normalizedPhone ? { phone: normalizedPhone } : undefined,
      ].filter(Boolean) as Prisma.EmployeeWhereInput[],
    },
  });
}

async function findOrCreateConversation(event: NormalizedWhatsAppInboundMessage, companyId: string, employeeId: string, employeeName: string, client: InboundClient) {
  const existing = await client.conversation.findFirst({
    where: {
      companyId,
      employeeId,
      status: {
        in: [ConversationStatus.OPEN, ConversationStatus.WAITING_EMPLOYEE, ConversationStatus.WAITING_TECHNICIAN],
      },
    },
    orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
  });

  if (existing) return existing;

  return client.conversation.create({
    data: {
      companyId,
      employeeId,
      title: `WhatsApp de ${employeeName}`,
      status: ConversationStatus.WAITING_TECHNICIAN,
      lastMessageAt: event.receivedAt,
    },
  });
}

async function findRelatedDelivery(event: NormalizedWhatsAppInboundMessage, companyId: string, employeeId: string, client: InboundClient) {
  if (event.contextMessageId) {
    const byContext = await client.messageDelivery.findFirst({
      where: {
        companyId,
        employeeId,
        externalMessageId: event.contextMessageId,
        answer: null,
      },
      orderBy: { createdAt: "desc" },
    });
    if (byContext) return byContext;
  }

  return client.messageDelivery.findFirst({
    where: {
      companyId,
      employeeId,
      status: {
        in: [DeliveryStatus.PENDING, DeliveryStatus.SENT],
      },
      answer: null,
    },
    orderBy: { createdAt: "desc" },
  });
}

async function processStatusEvent(event: NormalizedWhatsAppStatus, client: InboundClient) {
  const company = await findCompanyForWebhook(event.phoneNumberId, client);
  if (!company) {
    await markWebhookEvent(event, "IGNORED", "Empresa não localizada para status do WhatsApp.", client);
    return { processed: false, reason: "company_not_found" };
  }

  const timestampField =
    event.status === "DELIVERED" ? { deliveredAt: event.timestamp } :
    event.status === "READ" ? { readAt: event.timestamp } :
    event.status === "FAILED" ? { failedAt: event.timestamp } :
    event.status === "SENT" ? { sentAt: event.timestamp } :
    {};

  await client.message.updateMany({
    where: {
      companyId: company.id,
      externalMessageId: event.externalMessageId,
    },
    data: {
      externalStatus: event.status,
      providerError: event.safeError,
      ...timestampField,
    },
  });

  await client.messageDelivery.updateMany({
    where: {
      companyId: company.id,
      externalMessageId: event.externalMessageId,
    },
    data: {
      externalStatus: event.status,
      providerError: event.safeError,
      status: event.status === "FAILED" ? DeliveryStatus.FAILED : undefined,
      ...timestampField,
    },
  });

  await markWebhookEvent(event, "PROCESSED", `Status ${event.status} processado.`, client, company.id);
  return { processed: true };
}

async function processMessageEvent(event: NormalizedWhatsAppInboundMessage, client: InboundClient) {
  const company = await findCompanyForWebhook(event.phoneNumberId, client);
  if (!company) {
    await markWebhookEvent(event, "IGNORED", "Empresa não localizada para mensagem do WhatsApp.", client);
    return { processed: false, reason: "company_not_found" };
  }

  const employee = await findEmployeeByPhone(company.id, event.fromNormalized, event.from, client);
  if (!employee) {
    await markWebhookEvent(event, "IGNORED", "Colaborador não localizado para telefone recebido.", client, company.id);
    return { processed: false, reason: "employee_not_found" };
  }

  const conversation = await findOrCreateConversation(event, company.id, employee.id, employee.name, client);
  const delivery = await findRelatedDelivery(event, company.id, employee.id, client);
  const classification = classifyAnswer(event.text, {
    department: employee.department,
    defaultResponsible: conversation.assignedTechnicianName ?? "Técnico de Segurança",
    now: event.receivedAt,
  });

  const message = await client.message.create({
    data: {
      companyId: company.id,
      conversationId: conversation.id,
      employeeId: employee.id,
      direction: MessageDirection.INBOUND,
      source: MessageSource.WHATSAPP,
      body: event.text,
      provider: "META",
      externalMessageId: event.externalMessageId,
      externalStatus: "RECEIVED",
      receivedAt: event.receivedAt,
      createdAt: event.receivedAt,
    },
  });

  await client.conversation.update({
    where: { id: conversation.id },
    data: {
      status: ConversationStatus.WAITING_TECHNICIAN,
      priority: classification.priority,
      category: classification.category,
      lastMessageAt: event.receivedAt,
    },
  });

  let answerId: string | undefined;
  if (delivery) {
    const answer = await client.answer.create({
      data: {
        deliveryId: delivery.id,
        employeeId: employee.id,
        questionId: delivery.questionId,
        value: event.text,
        source: AnswerSource.WHATSAPP,
        category: classification.category,
        classificationType: classification.classificationType,
        priority: classification.priority,
        isCritical: classification.isCritical,
        receivedAt: event.receivedAt,
      },
    });
    answerId = answer.id;

    await client.messageDelivery.update({
      where: { id: delivery.id },
      data: {
        status: DeliveryStatus.ANSWERED,
      },
    });
  }

  await client.classificationResult.create({
    data: {
      companyId: company.id,
      employeeId: employee.id,
      answerId,
      conversationId: conversation.id,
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
      companyId: company.id,
      deliveryId: delivery?.id,
      answerId,
      conversationId: conversation.id,
      type: "CONVERSATION_MESSAGE",
      title: "Mensagem recebida pelo WhatsApp",
      description: event.text,
      metadata: {
        provider: "META",
        externalMessageId: event.externalMessageId,
        messageType: event.messageType,
      },
    },
    client,
  );

  await createHistoryEvent(
    {
      companyId: company.id,
      deliveryId: delivery?.id,
      answerId,
      conversationId: conversation.id,
      type: "ANSWER_CLASSIFIED",
      title: "Mensagem classificada",
      description: classification.explanation,
      metadata: {
        category: classification.category,
        subcategory: classification.subcategory,
        criticality: classification.criticality,
        shouldCreatePending: classification.shouldCreatePending,
      },
    },
    client,
  );

  if (classification.shouldCreatePending) {
    await createPendingFromClassification(
      {
        companyId: company.id,
        employeeId: employee.id,
        deliveryId: delivery?.id,
        answerId,
        conversationId: conversation.id,
        answerValue: event.text,
        classification,
      },
      client,
    );
  }

  await markWebhookEvent(event, "PROCESSED", `Mensagem ${message.id} processada.`, client, company.id);
  return { processed: true, messageId: message.id };
}

export async function processWhatsAppWebhookEvent(event: NormalizedWhatsAppEvent) {
  return prisma.$transaction(async (tx) => {
    const idempotency = await ensureWebhookEvent(event, tx);
    if (idempotency.duplicate) {
      return { processed: false, duplicate: true };
    }

    if (event.kind === "status") {
      return processStatusEvent(event, tx);
    }

    return processMessageEvent(event, tx);
  });
}
