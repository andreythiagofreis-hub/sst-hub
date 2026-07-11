"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cancelPending, resolvePending } from "@/services/pendingService";

function getFormValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível atualizar a pendência.";
}

export async function resolvePendingAction(formData: FormData) {
  let target = "/pendencias?updated=resolved";

  try {
    await resolvePending(getFormValue(formData, "pendingId"));

    revalidatePath("/pendencias");
    revalidatePath("/dashboard");
  } catch (error) {
    target = `/pendencias?error=${encodeURIComponent(getErrorMessage(error))}`;
  }

  redirect(target);
}

export async function cancelPendingAction(formData: FormData) {
  let target = "/pendencias?updated=canceled";

  try {
    await cancelPending(getFormValue(formData, "pendingId"));

    revalidatePath("/pendencias");
    revalidatePath("/dashboard");
  } catch (error) {
    target = `/pendencias?error=${encodeURIComponent(getErrorMessage(error))}`;
  }

  redirect(target);
}

