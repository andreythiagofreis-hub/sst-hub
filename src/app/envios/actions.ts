"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { generateTodayDeliveries } from "@/services/deliveryService";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível gerar os envios de hoje.";
}

export async function generateTodayDeliveriesAction() {
  let target = "/envios";

  try {
    const result = await generateTodayDeliveries();
    const params = new URLSearchParams({
      created: String(result.created),
      skipped: String(result.skipped),
      employees: String(result.activeEmployees),
      questions: String(result.activeQuestions),
      sent: String(result.sent),
      failed: String(result.failed),
    });

    revalidatePath("/envios");
    revalidatePath("/dashboard");
    revalidatePath("/respostas");
    revalidatePath("/inbox");
    revalidatePath("/relatorios");

    target = `/envios?${params.toString()}`;
  } catch (error) {
    target = `/envios?error=${encodeURIComponent(getErrorMessage(error))}`;
  }

  redirect(target);
}
