"use server";

import { revalidatePath } from "next/cache";
import { setConversationSolutionStatus } from "@/services/inboxService";

function getFormValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function toggleConversationSolutionAction(formData: FormData) {
  const conversationId = getFormValue(formData, "conversationId");
  const solved = getFormValue(formData, "solved") === "true";

  await setConversationSolutionStatus(conversationId, solved);

  revalidatePath("/respostas");
  revalidatePath("/inbox");
  revalidatePath("/pendencias");
  revalidatePath("/dashboard");
  revalidatePath("/relatorios");
}
