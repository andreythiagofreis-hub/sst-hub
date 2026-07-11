"use server";

import { Priority, QuestionType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createQuestion, deleteQuestion, duplicateQuestion, toggleQuestion } from "@/services/questionService";

const value = (data: FormData, key: string) => String(data.get(key) ?? "");
const values = (data: FormData, key: string) => data.getAll(key).map(String).filter(Boolean);
const questionType = (input: string) => input === "TEXT" ? QuestionType.TEXT : input === "NUMBER" ? QuestionType.NUMBER : QuestionType.YES_NO;
const priority = (input: string) => Object.values(Priority).includes(input as Priority) ? input as Priority : Priority.LOW;
const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Não foi possível concluir a operação.";

export async function createQuestionAction(formData: FormData) {
  let target = "/perguntas?created=1";
  try {
    await createQuestion({
      title: value(formData, "title"), text: value(formData, "text"), type: questionType(value(formData, "type")),
      status: value(formData, "status") || "ACTIVE", classification: value(formData, "classification") || "ROUTINE",
      responseType: value(formData, "responseType") || "YES_NO", priority: priority(value(formData, "priority")),
      requiresEvidence: value(formData, "requiresEvidence") === "on", targetMode: value(formData, "targetMode") || "COLLECTIVE",
      target: { units: values(formData, "units"), departments: values(formData, "departments"), teams: values(formData, "teams"), roles: values(formData, "roles"), shifts: values(formData, "shifts"), employeeIds: values(formData, "employeeIds") },
      schedule: { mode: value(formData, "scheduleMode") || "MANUAL", date: value(formData, "scheduleDate"), time: value(formData, "scheduleTime"), daysOfWeek: values(formData, "daysOfWeek") },
      responseDeadline: { type: value(formData, "deadlineType") || "NONE", value: value(formData, "deadlineValue") },
      automaticActions: values(formData, "automaticActions"), alternatives: value(formData, "alternatives").split("\n").map((item) => item.trim()).filter(Boolean),
      normativeReference: value(formData, "normativeReference"),
    });
    revalidatePath("/perguntas"); revalidatePath("/dashboard");
  } catch (error) { target = `/perguntas?error=${encodeURIComponent(errorMessage(error))}`; }
  redirect(target);
}

async function runQuestionAction(formData: FormData, operation: (id: string) => Promise<unknown>, success: string) {
  let target = `/perguntas?success=${encodeURIComponent(success)}`;
  try { await operation(value(formData, "id")); revalidatePath("/perguntas"); revalidatePath("/dashboard"); }
  catch (error) { target = `/perguntas?error=${encodeURIComponent(errorMessage(error))}`; }
  redirect(target);
}

export async function toggleQuestionAction(data: FormData) { return runQuestionAction(data, toggleQuestion, "Status da pergunta atualizado."); }
export async function duplicateQuestionAction(data: FormData) { return runQuestionAction(data, duplicateQuestion, "Pergunta duplicada como rascunho."); }
export async function deleteQuestionAction(data: FormData) { return runQuestionAction(data, deleteQuestion, "Pergunta excluída."); }
