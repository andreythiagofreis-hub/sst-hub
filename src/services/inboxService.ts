import { ClassificationCategory, ConversationStatus, MessageDirection, MessageSource, Priority } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizePhoneToE164 } from "@/lib/phone";
import { sendWhatsAppMediaRequest, sendWhatsAppMessage } from "@/lib/whatsapp";
import { classifyAnswer } from "@/services/classificationService";
import { getCurrentCompany } from "@/services/companyService";
import { createHistoryEvent } from "@/services/historyService";
import { createPendingFromClassification } from "@/services/pendingService";
import { createActionPlanForPending } from "@/services/actionPlanService";

type CreateConversationInput = {
  employeeId: string;
  title: string;
  category: ClassificationCategory;
  priority: Priority;
  assignedTechnicianName?: string;
  openingMessage: string;
};

type SendMessageInput = {
  conversationId: string;
  body: string;
};

type AddInternalNoteInput = {
  conversationId: string;
  authorName: string;
  body: string;
};

type CreateOccurrenceInput = {
  conversationId: string;
  title: string;
  description: string;
  category: ClassificationCategory;
  priority: Priority;
};

function normalizeText(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

function getWhatsAppRecipient(phone: string) {
  const normalized = normalizePhoneToE164(phone);
  return normalized.ok ? normalized.value : phone;
}

function isRoutineMessage(body: string | undefined) {
  const normalized = body
    ?.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

  if (!normalized) return false;

  return ["sim", "tudo certo", "checklist concluido", "nenhuma pendencia"].includes(normalized);
}

async function getCompanyOrThrow() {
  const company = await getCurrentCompany();
  if (!company) {
    throw new Error("Nenhuma empresa encontrada. Configure o onboarding ou rode o seed.");
  }

  return company;
}

async function getConversationOrThrow(conversationId: string) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      employee: true,
    },
  });

  if (!conversation) {
    throw new Error("Conversa não encontrada.");
  }

  return conversation;
}

export async function listInboxConversations() {
  const company = await getCurrentCompany();
  if (!company) return [];

  return prisma.conversation.findMany({
    where: {
      companyId: company.id,
      status: {
        not: ConversationStatus.ARCHIVED,
      },
    },
    include: {
      employee: true,
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      internalNotes: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      occurrences: {
        where: { status: "OPEN" },
      },
    },
    orderBy: [{ priority: "desc" }, { lastMessageAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function listAttendanceInboxConversations() {
  const company = await getCurrentCompany();
  if (!company) return [];

  const conversations = await prisma.conversation.findMany({
    where: {
      companyId: company.id,
      status: {
        in: [ConversationStatus.OPEN, ConversationStatus.WAITING_TECHNICIAN, ConversationStatus.WAITING_EMPLOYEE, ConversationStatus.RESOLVED],
      },
    },
    include: {
      employee: true,
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      occurrences: {
        where: { status: "OPEN" },
      },
      classifications: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: [{ priority: "desc" }, { lastMessageAt: "desc" }, { updatedAt: "desc" }],
  });

  return conversations.filter((conversation) => {
    const latestMessage = conversation.messages[0];
    if (latestMessage?.direction === MessageDirection.INBOUND && isRoutineMessage(latestMessage.body)) {
      return false;
    }

    return true;
  });
}

export async function setConversationSolutionStatus(conversationId: string, solved: boolean) {
  const conversation = await getConversationOrThrow(conversationId);
  const changedAt = new Date();

  return prisma.$transaction(async (tx) => {
    const actionPlans = await tx.actionPlan.findMany({
      where: {
        conversationId: conversation.id,
        pendingId: {
          not: null,
        },
      },
      select: {
        pendingId: true,
      },
    });
    const pendingIds = [...new Set(actionPlans.map((plan) => plan.pendingId).filter((pendingId): pendingId is string => Boolean(pendingId)))];

    const updatedConversation = await tx.conversation.update({
      where: { id: conversation.id },
      data: {
        status: solved ? ConversationStatus.RESOLVED : ConversationStatus.OPEN,
        resolvedAt: solved ? changedAt : null,
        lastMessageAt: changedAt,
      },
    });

    if (solved) {
      await tx.actionPlan.updateMany({
        where: {
          conversationId: conversation.id,
          status: {
            in: ["OPEN", "IN_PROGRESS"],
          },
        },
        data: {
          status: "DONE",
          completedAt: changedAt,
        },
      });

      if (pendingIds.length > 0) {
        await tx.pendingItem.updateMany({
          where: {
            id: {
              in: pendingIds,
            },
            status: {
              in: ["OPEN", "IN_PROGRESS"],
            },
          },
          data: {
            status: "RESOLVED",
            resolvedAt: changedAt,
          },
        });
      }
    } else {
      await tx.actionPlan.updateMany({
        where: {
          conversationId: conversation.id,
          status: "DONE",
        },
        data: {
          status: "IN_PROGRESS",
          completedAt: null,
        },
      });

      if (pendingIds.length > 0) {
        await tx.pendingItem.updateMany({
          where: {
            id: {
              in: pendingIds,
            },
            status: "RESOLVED",
          },
          data: {
            status: "IN_PROGRESS",
            resolvedAt: null,
          },
        });
      }
    }

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: solved ? "PENDING_RESOLVED" : "ACTION_PLAN_UPDATED",
        title: solved ? "Atendimento solucionado" : "Atendimento reaberto",
        description: solved
          ? "Atendimento marcado como solucionado pela Caixa de Entrada."
          : "Atendimento marcado como não solucionado pela Caixa de Entrada.",
        metadata: {
          solved,
          changedAt: changedAt.toISOString(),
          previousStatus: conversation.status,
          nextStatus: updatedConversation.status,
          affectedPendingIds: pendingIds,
        },
      },
      tx,
    );

    return updatedConversation;
  });
}

export async function getInboxConversation(conversationId?: string) {
  const conversations = await listInboxConversations();
  const selectedId = conversationId ?? conversations[0]?.id;

  if (!selectedId) {
    return {
      conversations,
      selectedConversation: null,
    };
  }

  const selectedConversation = await prisma.conversation.findUnique({
    where: { id: selectedId },
    include: {
      employee: true,
      messages: {
        orderBy: { createdAt: "asc" },
      },
      internalNotes: {
        orderBy: { createdAt: "asc" },
      },
      occurrences: {
        orderBy: { createdAt: "desc" },
      },
      attachments: {
        orderBy: { createdAt: "desc" },
      },
      classifications: {
        orderBy: { createdAt: "asc" },
      },
      actionPlans: {
        orderBy: { createdAt: "desc" },
      },
      historyEvents: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return {
    conversations,
    selectedConversation,
  };
}

export async function createConversation(input: CreateConversationInput) {
  const company = await getCompanyOrThrow();
  const title = input.title.trim();
  const openingMessage = input.openingMessage.trim();

  if (!input.employeeId) {
    throw new Error("Selecione um colaborador.");
  }

  if (title.length < 3) {
    throw new Error("Informe um título válido para a conversa.");
  }

  if (openingMessage.length < 3) {
    throw new Error("Informe a mensagem inicial.");
  }

  const employee = await prisma.employee.findFirst({
    where: {
      id: input.employeeId,
      companyId: company.id,
    },
  });

  if (!employee) {
    throw new Error("Colaborador não encontrado para esta empresa.");
  }

  return prisma.$transaction(async (tx) => {
    const conversation = await tx.conversation.create({
      data: {
        companyId: company.id,
        employeeId: employee.id,
        title,
        category: input.category,
        priority: input.priority,
        assignedTechnicianName: normalizeText(input.assignedTechnicianName),
        status: ConversationStatus.WAITING_EMPLOYEE,
        lastMessageAt: new Date(),
      },
    });

    const simulatedSend = await sendWhatsAppMessage({
      to: getWhatsAppRecipient(employee.phone),
      message: openingMessage,
    });

    await tx.message.create({
      data: {
        companyId: company.id,
        conversationId: conversation.id,
        employeeId: employee.id,
        direction: MessageDirection.OUTBOUND,
        source: MessageSource.PANEL,
        body: openingMessage,
        provider: simulatedSend.provider,
        externalMessageId: simulatedSend.externalId,
        externalStatus: simulatedSend.status === "failed" ? "FAILED" : "SENT",
        providerError: simulatedSend.safeError,
        sentAt: new Date(),
      },
    });

    await createHistoryEvent(
      {
        companyId: company.id,
        conversationId: conversation.id,
        type: "CONVERSATION_MESSAGE",
        title: "Conversa aberta",
        description: openingMessage,
        metadata: {
          source: "PANEL",
          provider: simulatedSend.provider,
          externalId: simulatedSend.externalId,
        },
      },
      tx,
    );

    return conversation;
  });
}

export async function sendConversationMessage(input: SendMessageInput) {
  const body = input.body.trim();

  if (body.length < 1) {
    throw new Error("Informe uma mensagem.");
  }

  const conversation = await getConversationOrThrow(input.conversationId);
  const simulatedSend = await sendWhatsAppMessage({
    to: getWhatsAppRecipient(conversation.employee.phone),
    message: body,
  });

  return prisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        employeeId: conversation.employeeId,
        direction: MessageDirection.OUTBOUND,
        source: MessageSource.PANEL,
        body,
        provider: simulatedSend.provider,
        externalMessageId: simulatedSend.externalId,
        externalStatus: simulatedSend.status === "failed" ? "FAILED" : "SENT",
        providerError: simulatedSend.safeError,
        sentAt: new Date(),
      },
    });

    await tx.conversation.update({
      where: { id: conversation.id },
      data: {
        status: ConversationStatus.WAITING_EMPLOYEE,
        lastMessageAt: new Date(),
      },
    });

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "CONVERSATION_MESSAGE",
        title: "Mensagem enviada",
        description: body,
        metadata: {
          source: "PANEL",
          provider: simulatedSend.provider,
          externalId: simulatedSend.externalId,
        },
      },
      tx,
    );

    return message;
  });
}

export async function simulateInboundMessage(input: SendMessageInput) {
  const body = input.body.trim();

  if (body.length < 1) {
    throw new Error("Informe a mensagem recebida.");
  }

  const conversation = await getConversationOrThrow(input.conversationId);
  const classification = classifyAnswer(body, {
    department: conversation.employee.department,
    defaultResponsible: conversation.assignedTechnicianName ?? "Técnico de Segurança",
  });

  return prisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        employeeId: conversation.employeeId,
        direction: MessageDirection.INBOUND,
        source: MessageSource.WHATSAPP,
        body,
        receivedAt: new Date(),
      },
    });

    await tx.conversation.update({
      where: { id: conversation.id },
      data: {
        status: ConversationStatus.WAITING_TECHNICIAN,
        priority: classification.priority,
        category: classification.category,
        lastMessageAt: new Date(),
      },
    });

    await tx.classificationResult.create({
      data: {
        companyId: conversation.companyId,
        employeeId: conversation.employeeId,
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
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "CONVERSATION_MESSAGE",
        title: "Mensagem recebida",
        description: body,
        metadata: {
          source: "WHATSAPP_SIMULADO",
        },
      },
      tx,
    );

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "ANSWER_CLASSIFIED",
        title: "Mensagem classificada",
        description: classification.explanation,
        metadata: {
          category: classification.category,
          subcategory: classification.subcategory,
          criticality: classification.criticality,
          shouldCreatePending: classification.shouldCreatePending,
          recommendedDueAt: classification.recommendedDueAt?.toISOString(),
        },
      },
      tx,
    );

    if (classification.shouldCreatePending) {
      await createPendingFromClassification(
        {
          companyId: conversation.companyId,
          employeeId: conversation.employeeId,
          conversationId: conversation.id,
          answerValue: body,
          classification,
        },
        tx,
      );
    }

    return message;
  });
}

export async function addInternalNote(input: AddInternalNoteInput) {
  const body = input.body.trim();
  const authorName = input.authorName.trim() || "Técnico de Segurança";

  if (body.length < 1) {
    throw new Error("Informe o comentário interno.");
  }

  const conversation = await getConversationOrThrow(input.conversationId);

  return prisma.$transaction(async (tx) => {
    const note = await tx.internalNote.create({
      data: {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        authorName,
        body,
      },
    });

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "CONVERSATION_MESSAGE",
        title: "Comentário interno",
        description: body,
        metadata: {
          authorName,
        },
      },
      tx,
    );

    return note;
  });
}

export async function closeConversation(conversationId: string) {
  const conversation = await getConversationOrThrow(conversationId);

  return prisma.$transaction(async (tx) => {
    const updated = await tx.conversation.update({
      where: { id: conversation.id },
      data: {
        status: ConversationStatus.RESOLVED,
        lastMessageAt: new Date(),
      },
    });

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "ACTION_PLAN_UPDATED",
        title: "Atendimento encerrado",
        description: "Conversa encerrada pelo painel.",
      },
      tx,
    );

    return updated;
  });
}

export async function reopenConversation(conversationId: string) {
  const conversation = await getConversationOrThrow(conversationId);

  return prisma.$transaction(async (tx) => {
    const updated = await tx.conversation.update({
      where: { id: conversation.id },
      data: {
        status: ConversationStatus.OPEN,
        lastMessageAt: new Date(),
      },
    });

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "ACTION_PLAN_UPDATED",
        title: "Atendimento reaberto",
        description: "Conversa reaberta pelo painel.",
      },
      tx,
    );

    return updated;
  });
}

export async function createPendingFromConversation(conversationId: string) {
  const conversation = await getConversationOrThrow(conversationId);

  const existing = await prisma.pendingItem.findFirst({
    where: {
      companyId: conversation.companyId,
      employeeId: conversation.employeeId,
      status: {
        in: ["OPEN", "IN_PROGRESS"],
      },
      description: {
        contains: conversation.title,
      },
    },
  });

  if (existing) return existing;

  return prisma.$transaction(async (tx) => {
    const pending = await tx.pendingItem.create({
      data: {
        companyId: conversation.companyId,
        employeeId: conversation.employeeId,
        type: "OTHER",
        status: "OPEN",
        priority: conversation.priority,
        description: `Pendência criada pela Central Operacional: ${conversation.title}`,
        dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        pendingId: pending.id,
        conversationId: conversation.id,
        type: "PENDING_CREATED",
        title: "Pendência criada pela Central Operacional",
        description: pending.description,
        metadata: {
          conversationId: conversation.id,
          priority: pending.priority,
        },
      },
      tx,
    );

    await createActionPlanForPending(
      {
        companyId: conversation.companyId,
        employeeId: conversation.employeeId,
        pendingId: pending.id,
        conversationId: conversation.id,
        title: `Plano de ação: ${conversation.title}`,
        description: pending.description,
        responsible: conversation.assignedTechnicianName ?? "Técnico de Segurança",
        dueAt: pending.dueAt,
      },
      tx,
    );

    return pending;
  });
}

export async function createOccurrence(input: CreateOccurrenceInput) {
  const conversation = await getConversationOrThrow(input.conversationId);
  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 3 || description.length < 5) {
    throw new Error("Informe título e descrição da ocorrência.");
  }

  return prisma.$transaction(async (tx) => {
    const occurrence = await tx.occurrence.create({
      data: {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        employeeId: conversation.employeeId,
        title,
        description,
        category: input.category,
        priority: input.priority,
        status: "OPEN",
      },
    });

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "OCCURRENCE_CREATED",
        title: "Ocorrência criada",
        description: `${title}: ${description}`,
        metadata: {
          occurrenceId: occurrence.id,
          category: occurrence.category,
          priority: occurrence.priority,
        },
      },
      tx,
    );

    return occurrence;
  });
}

export async function requestMedia(conversationId: string, mediaType: "foto" | "vídeo") {
  const conversation = await getConversationOrThrow(conversationId);
  const message = mediaType === "foto" ? "Precisamos de uma foto para registrar a evidência." : "Precisamos de um vídeo para avaliar a situação.";
  const simulatedSend = await sendWhatsAppMediaRequest({
    to: getWhatsAppRecipient(conversation.employee.phone),
    message,
    mediaType,
  });

  return prisma.$transaction(async (tx) => {
    const sentMessage = await tx.message.create({
      data: {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        employeeId: conversation.employeeId,
        direction: MessageDirection.OUTBOUND,
        source: MessageSource.PANEL,
        body: simulatedSend.message,
        provider: simulatedSend.provider,
        externalMessageId: simulatedSend.externalId,
        externalStatus: simulatedSend.status === "failed" ? "FAILED" : "SENT",
        providerError: simulatedSend.safeError,
        sentAt: new Date(),
      },
    });

    await tx.conversation.update({
      where: { id: conversation.id },
      data: {
        status: ConversationStatus.WAITING_EMPLOYEE,
        lastMessageAt: new Date(),
      },
    });

    await createHistoryEvent(
      {
        companyId: conversation.companyId,
        conversationId: conversation.id,
        type: "CONVERSATION_MESSAGE",
        title: mediaType === "foto" ? "Solicitação de foto" : "Solicitação de vídeo",
        description: simulatedSend.message,
        metadata: {
          mediaType,
          provider: simulatedSend.provider,
          externalId: simulatedSend.externalId,
        },
      },
      tx,
    );

    return sentMessage;
  });
}
