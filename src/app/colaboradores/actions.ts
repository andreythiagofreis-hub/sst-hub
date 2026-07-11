"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createEmployee } from "@/services/employeeService";

function getFormValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível cadastrar o colaborador.";
}

export async function createEmployeeAction(formData: FormData) {
  let target = "/colaboradores?created=1";

  try {
    await createEmployee({
      name: getFormValue(formData, "name"),
      phone: getFormValue(formData, "phone"),
      document: getFormValue(formData, "document"),
      role: getFormValue(formData, "role"),
      department: getFormValue(formData, "department"),
      active: formData.get("active") === "on",
    });

    revalidatePath("/colaboradores");
    revalidatePath("/dashboard");
  } catch (error) {
    target = `/colaboradores?error=${encodeURIComponent(getErrorMessage(error))}`;
  }

  redirect(target);
}

