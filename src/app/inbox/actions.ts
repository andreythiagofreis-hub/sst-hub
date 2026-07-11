"use server";

import { ClassificationCategory, Priority } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { completeActionPlan } from "@/services/actionPlanService";
import {
  addInternalNote,
  closeConversation,
  createConversation,
  createOccurrence,
  createPendingFromConversation,
  reopenConversation,
  requestMedia,
  sendConversationMessage,
  simulateInboundMessage,
} from "@/services/inboxService";

function getFormValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível concluir a ação.";
}

function getCategory(value: string) {
  if (value in ClassificationCategory) return value as ClassificationCategory;
  return ClassificationCategory.OTHER;
}

function getPriority(value: string) {
  if (value in Priority) return value as Priority;
  return Priority.MEDIUM;
}

function redirectToInbox(conversationId?: string, success?: string, error?: string): never {
  const params = new URLSearchParams();
  if (conversationId) params.set("conversationId", conversationId);
  if (success) params.set("success", success);
  if (error) params.set("error", error);

  redirect(`/inbox${params.toString() ? `?${params.toString()}` : ""}`);
}

export async function createConversationAction(formData: FormData) {
  try {
    const conversation = await createConversation({
      employeeId: getFormValue(formData, "employeeId"),
      title: getFormValue(formData, "title"),
      category: getCategory(getFormValue(formData, "category")),
      priority: getPriority(getFormValue(formData, "priority")),
      assignedTechnicianName: getFormValue(formData, "assignedTechnicianName"),
      openingMessage: getFormValue(formData, "openingMessage"),
    });

    revalidatePath("/inbox");
    redirectToInbox(conversation.id, "Conversa criada e mensagem simulada enviada.");
  } catch (error) {
    redirectToInbox(undefined, undefined, getErrorMessage(error));
  }
}

export async function sendConversationMessageAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await sendConversationMessage({
      conversationId,
      body: getFormValue(formData, "body"),
    });

    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Mensagem simulada enviada.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function simulateInboundMessageAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await simulateInboundMessage({
      conversationId,
      body: getFormValue(formData, "body"),
    });

    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Mensagem recebida simulada.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function addInternalNoteAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await addInternalNote({
      conversationId,
      authorName: getFormValue(formData, "authorName"),
      body: getFormValue(formData, "body"),
    });

    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Comentário interno salvo.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function closeConversationAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await closeConversation(conversationId);
    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Atendimento encerrado.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function reopenConversationAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await reopenConversation(conversationId);
    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Atendimento reaberto.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function createPendingFromConversationAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await createPendingFromConversation(conversationId);
    revalidatePath("/inbox");
    revalidatePath("/pendencias");
    revalidatePath("/dashboard");
    redirectToInbox(conversationId, "Pendência criada a partir da conversa.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function createOccurrenceAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await createOccurrence({
      conversationId,
      title: getFormValue(formData, "title"),
      description: getFormValue(formData, "description"),
      category: getCategory(getFormValue(formData, "category")),
      priority: getPriority(getFormValue(formData, "priority")),
    });

    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Ocorrência criada.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function requestPhotoAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await requestMedia(conversationId, "foto");
    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Solicitação de foto enviada.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function requestVideoAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await requestMedia(conversationId, "vídeo");
    revalidatePath("/inbox");
    redirectToInbox(conversationId, "Solicitação de vídeo enviada.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}

export async function completeActionPlanAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");

  try {
    await completeActionPlan(getFormValue(formData, "actionPlanId"), getFormValue(formData, "evidenceNotes"));
    revalidatePath("/inbox");
    revalidatePath("/pendencias");
    revalidatePath("/dashboard");
    redirectToInbox(conversationId, "Plano de ação concluído.");
  } catch (error) {
    redirectToInbox(conversationId, undefined, getErrorMessage(error));
  }
}
