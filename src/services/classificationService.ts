import { ClassificationCategory, PendingType, Priority } from "@prisma/client";

export type ClassificationContext = {
  department?: string | null;
  defaultResponsible?: string | null;
  now?: Date;
};

export type AnswerClassification = {
  category: ClassificationCategory;
  subcategory?: string;
  classificationType?: string;
  priority: Priority;
  criticality: Priority;
  department?: string;
  suggestedResponsible: string;
  recommendedDueAt?: Date;
  isCritical: boolean;
  shouldCreatePending: boolean;
  pendingType?: PendingType;
  summary: string;
  explanation: string;
};

type ClassificationRule = {
  keywords: string[];
  category: ClassificationCategory;
  subcategory: string;
  criticality: Priority;
  pendingType: PendingType;
  dueHours: number;
  suggestedResponsible: string;
  explanation: string;
};

const classificationRules: ClassificationRule[] = [
  {
    keywords: ["sem luva", "falta luva", "luva rasgada", "luvas"],
    category: ClassificationCategory.EPI,
    subcategory: "Luvas",
    criticality: Priority.HIGH,
    pendingType: PendingType.EPI_PROBLEM,
    dueHours: 8,
    suggestedResponsible: "Técnico de Segurança",
    explanation: "Termos relacionados a luvas indicam falha de fornecimento, uso ou conservação de EPI.",
  },
  {
    keywords: ["sem epi", "falta epi", "sem capacete", "sem bota", "sem óculos", "sem oculos"],
    category: ClassificationCategory.EPI,
    subcategory: "EPI geral",
    criticality: Priority.HIGH,
    pendingType: PendingType.EPI_PROBLEM,
    dueHours: 8,
    suggestedResponsible: "Técnico de Segurança",
    explanation: "A resposta indica ausência ou problema com equipamento de proteção.",
  },
  {
    keywords: ["escorregadio", "piso molhado", "risco de queda", "fio exposto", "condição insegura", "condicao insegura"],
    category: ClassificationCategory.UNSAFE_CONDITION,
    subcategory: "Condição insegura",
    criticality: Priority.HIGH,
    pendingType: PendingType.UNSAFE_CONDITION,
    dueHours: 12,
    suggestedResponsible: "Líder do setor",
    explanation: "A resposta relata risco físico no ambiente de trabalho.",
  },
  {
    keywords: ["quase acidente", "quase caiu", "por pouco", "near miss"],
    category: ClassificationCategory.NEAR_MISS,
    subcategory: "Quase acidente",
    criticality: Priority.CRITICAL,
    pendingType: PendingType.INCIDENT_REPORT,
    dueHours: 2,
    suggestedResponsible: "Técnico de Segurança",
    explanation: "Quase acidentes precisam de investigação rápida para evitar recorrência.",
  },
  {
    keywords: ["acidente", "machucou", "ferimento", "sangramento"],
    category: ClassificationCategory.INCIDENT,
    subcategory: "Incidente com lesão",
    criticality: Priority.CRITICAL,
    pendingType: PendingType.INCIDENT_REPORT,
    dueHours: 1,
    suggestedResponsible: "Técnico de Segurança",
    explanation: "Termos de acidente ou lesão exigem registro e resposta imediata.",
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function addHours(date: Date, hours: number) {
  const next = new Date(date.getTime());
  next.setHours(next.getHours() + hours);
  return next;
}

export function classifyAnswer(value: string, context: ClassificationContext = {}): AnswerClassification {
  const normalizedValue = normalize(value);
  const now = context.now ?? new Date();

  const matchedRule = classificationRules.find((rule) =>
    rule.keywords.some((keyword) => normalizedValue.includes(normalize(keyword))),
  );

  if (!matchedRule) {
    return {
      category: ClassificationCategory.NORMAL,
      priority: Priority.LOW,
      criticality: Priority.LOW,
      department: context.department ?? undefined,
      suggestedResponsible: context.defaultResponsible ?? "Técnico de Segurança",
      isCritical: false,
      shouldCreatePending: false,
      summary: "Resposta sem indício crítico pelas regras atuais.",
      explanation: "Nenhuma palavra-chave operacional foi encontrada no motor de classificação da Sprint 6.",
    };
  }

  return {
    category: matchedRule.category,
    subcategory: matchedRule.subcategory,
    classificationType: matchedRule.subcategory,
    priority: matchedRule.criticality,
    criticality: matchedRule.criticality,
    department: context.department ?? undefined,
    suggestedResponsible: context.defaultResponsible ?? matchedRule.suggestedResponsible,
    recommendedDueAt: addHours(now, matchedRule.dueHours),
    isCritical: matchedRule.criticality === Priority.HIGH || matchedRule.criticality === Priority.CRITICAL,
    shouldCreatePending: true,
    pendingType: matchedRule.pendingType,
    summary: matchedRule.explanation,
    explanation: `${matchedRule.explanation} Prazo recomendado: ${matchedRule.dueHours}h.`,
  };
}

