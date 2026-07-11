"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { completeOnboarding } from "@/services/onboardingService";

function getFormValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function getFormValues(formData: FormData, key: string) {
  return formData.getAll(key).map((value) => String(value));
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível concluir a configuração.";
}

export async function completeOnboardingAction(formData: FormData) {
  let target = "/dashboard?onboarding=completed";

  try {
    await completeOnboarding({
      companyName: getFormValue(formData, "companyName"),
      companyPhone: getFormValue(formData, "companyPhone"),
      managerName: getFormValue(formData, "managerName"),
      managerEmail: getFormValue(formData, "managerEmail"),
      expectedEmployees: Number(getFormValue(formData, "expectedEmployees")),
      segment: getFormValue(formData, "segment"),
      desiredModules: getFormValues(formData, "desiredModules"),
      importMode: getFormValue(formData, "importMode"),
      firstQuestionTitle: getFormValue(formData, "firstQuestionTitle"),
      firstQuestionText: getFormValue(formData, "firstQuestionText"),
    });

    revalidatePath("/");
    revalidatePath("/onboarding");
    revalidatePath("/dashboard");
    revalidatePath("/perguntas");
  } catch (error) {
    target = `/onboarding?error=${encodeURIComponent(getErrorMessage(error))}`;
  }

  redirect(target);
}

