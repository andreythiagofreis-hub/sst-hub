import { Prisma, Priority, QuestionType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";

export type QuestionTarget = {
  units: string[];
  departments: string[];
  teams: string[];
  roles: string[];
  shifts: string[];
  employeeIds: string[];
};

export type CreateQuestionInput = {
  title: string;
  text: string;
  type: QuestionType;
  status: string;
  classification: string;
  responseType: string;
  priority: Priority;
  requiresEvidence: boolean;
  targetMode: string;
  target: QuestionTarget;
  schedule: Record<string, unknown>;
  responseDeadline: Record<string, unknown>;
  automaticActions: string[];
  alternatives: string[];
  normativeReference?: string;
};

const allowedQuestionTypes = new Set<QuestionType>([QuestionType.YES_NO, QuestionType.TEXT, QuestionType.NUMBER]);
const allowedTargetModes = new Set(["COLLECTIVE", "SEGMENTED", "INDIVIDUAL"]);
const emptyTarget: QuestionTarget = { units: [], departments: [], teams: [], roles: [], shifts: [], employeeIds: [] };

export async function listQuestions() {
  const company = await getCurrentCompany();
  if (!company) return [];
  return prisma.question.findMany({ where: { companyId: company.id }, orderBy: { createdAt: "desc" } });
}

export async function getQuestionFormOptions() {
  const company = await getCurrentCompany();
  if (!company) return { employees: [], units: [], departments: [], teams: [], roles: [], shifts: [] };
  const employees = await prisma.employee.findMany({ where: { companyId: company.id, active: true }, orderBy: { name: "asc" } });
  const unique = (values: Array<string | null>) => [...new Set(values.filter((value): value is string => Boolean(value)))].sort();
  return {
    employees: employees.map((item) => ({ id: item.id, name: item.name, phone: item.phone, registrationNumber: item.registrationNumber, department: item.department })),
    units: unique(employees.map((item) => item.unit)),
    departments: unique(employees.map((item) => item.department)),
    teams: unique(employees.map((item) => item.team)),
    roles: unique(employees.map((item) => item.role)),
    shifts: unique(employees.map((item) => item.shift)),
  };
}

export function parseQuestionTarget(value: Prisma.JsonValue | null): QuestionTarget {
  if (!value || Array.isArray(value) || typeof value !== "object") return emptyTarget;
  const target = value as Record<string, unknown>;
  const strings = (key: string) => Array.isArray(target[key]) ? (target[key] as unknown[]).filter((item): item is string => typeof item === "string") : [];
  return { units: strings("units"), departments: strings("departments"), teams: strings("teams"), roles: strings("roles"), shifts: strings("shifts"), employeeIds: strings("employeeIds") };
}

export async function countQuestionRecipients(targetMode: string, target: QuestionTarget) {
  const company = await getCurrentCompany();
  if (!company) return 0;
  const where: Prisma.EmployeeWhereInput = { companyId: company.id, active: true };
  if (targetMode === "INDIVIDUAL") where.id = { in: target.employeeIds };
  if (targetMode === "SEGMENTED") {
    const filters: Prisma.EmployeeWhereInput[] = [];
    if (target.units.length) filters.push({ unit: { in: target.units } });
    if (target.departments.length) filters.push({ department: { in: target.departments } });
    if (target.teams.length) filters.push({ team: { in: target.teams } });
    if (target.roles.length) filters.push({ role: { in: target.roles } });
    if (target.shifts.length) filters.push({ shift: { in: target.shifts } });
    where.OR = filters.length ? filters : [{ id: "__none__" }];
  }
  return prisma.employee.count({ where });
}

export async function createQuestion(input: CreateQuestionInput) {
  const company = await getCurrentCompany();
  if (!company) throw new Error("Nenhuma empresa encontrada. Rode o seed antes de cadastrar perguntas.");
  const title = input.title.trim();
  const text = input.text.trim();
  if (title.length < 3) throw new Error("Informe um título válido para a pergunta.");
  if (text.length < 10) throw new Error("Informe o texto completo da pergunta.");
  if (!allowedQuestionTypes.has(input.type)) throw new Error("Tipo de pergunta inválido.");
  if (!allowedTargetModes.has(input.targetMode)) throw new Error("Modalidade de envio inválida.");
  const recipients = await countQuestionRecipients(input.targetMode, input.target);
  if (input.status !== "DRAFT" && recipients === 0) throw new Error("Nenhum colaborador ativo foi encontrado para o público selecionado.");

  return prisma.question.create({
    data: {
      companyId: company.id, title, text, type: input.type,
      active: input.status === "ACTIVE" || input.status === "SCHEDULED",
      status: input.status, classification: input.classification, responseType: input.responseType,
      priority: input.priority, requiresEvidence: input.requiresEvidence, targetMode: input.targetMode,
      target: input.target as unknown as Prisma.InputJsonValue,
      schedule: input.schedule as Prisma.InputJsonValue,
      responseDeadline: input.responseDeadline as Prisma.InputJsonValue,
      automaticActions: input.automaticActions, alternatives: input.alternatives,
      normativeReference: input.normativeReference?.trim() || null,
    },
  });
}

export async function toggleQuestion(id: string) {
  const company = await getCurrentCompany();
  if (!company) throw new Error("Empresa não encontrada.");
  const question = await prisma.question.findFirst({ where: { id, companyId: company.id } });
  if (!question) throw new Error("Pergunta não encontrada.");
  return prisma.question.update({ where: { id }, data: { active: !question.active, status: question.active ? "PAUSED" : "ACTIVE" } });
}

export async function duplicateQuestion(id: string) {
  const company = await getCurrentCompany();
  if (!company) throw new Error("Empresa não encontrada.");
  const question = await prisma.question.findFirst({ where: { id, companyId: company.id } });
  if (!question) throw new Error("Pergunta não encontrada.");
  const json = (value: Prisma.JsonValue | null) => value === null ? Prisma.JsonNull : value as Prisma.InputJsonValue;
  return prisma.question.create({ data: {
    companyId: question.companyId,
    title: `${question.title} (cópia)`, text: question.text, type: question.type,
    active: false, status: "DRAFT", classification: question.classification,
    responseType: question.responseType, channel: question.channel, priority: question.priority,
    requiresEvidence: question.requiresEvidence, targetMode: question.targetMode,
    target: json(question.target), schedule: json(question.schedule),
    responseDeadline: json(question.responseDeadline), automaticActions: json(question.automaticActions),
    alternatives: json(question.alternatives), normativeReference: question.normativeReference,
    lastSentAt: null, nextSentAt: null,
  } });
}

export async function deleteQuestion(id: string) {
  const company = await getCurrentCompany();
  if (!company) throw new Error("Empresa não encontrada.");
  const deliveries = await prisma.messageDelivery.count({ where: { questionId: id, companyId: company.id } });
  if (deliveries > 0) throw new Error("Esta pergunta possui histórico de envios e não pode ser excluída. Pause-a para preservar os registros.");
  await prisma.question.deleteMany({ where: { id, companyId: company.id } });
}
