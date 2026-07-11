export type QuestionSuggestion = {
  category: string;
  responseType: string;
  audience: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  requiresEvidence: boolean;
  frequency: string;
  deadline: string;
  action: string;
  normativeReference?: string;
};

const rules = [
  { terms: ["epi", "equipamento de proteção"], category: "EPI", reference: "NR-6", priority: "HIGH" as const },
  { terms: ["máquina", "maquina"], category: "Segurança de máquinas", reference: "NR-12", priority: "HIGH" as const },
  { terms: ["altura"], category: "Trabalho em altura", reference: "NR-35", priority: "CRITICAL" as const },
  { terms: ["quase acidente"], category: "Quase acidente", priority: "HIGH" as const },
  { terms: ["acidente", "incidente"], category: "Incidente", priority: "CRITICAL" as const },
  { terms: ["treinamento"], category: "Treinamento", priority: "MEDIUM" as const },
];

export function qualifyQuestion(title: string, content: string): QuestionSuggestion {
  const text = `${title} ${content}`.toLocaleLowerCase("pt-BR");
  const match = rules.find((rule) => rule.terms.some((term) => text.includes(term)));
  const evidence = ["foto", "imagem", "evidência", "evidencia"].some((term) => text.includes(term));
  const audience = text.includes("macharia") ? "Setor ou time: Macharia" : text.includes("colagem") ? "Setor ou time: Colagem" : "Colaboradores operacionais";

  return {
    category: match?.category ?? "Rotina de SST",
    responseType: evidence ? "EVIDENCE" : "YES_NO",
    audience,
    priority: match?.priority ?? "MEDIUM",
    requiresEvidence: evidence,
    frequency: match ? "Diariamente" : "Manual",
    deadline: match?.priority === "CRITICAL" ? "30 minutos" : "8 horas",
    action: match ? "Criar pendência e encaminhar para Caixa de Entrada" : "Criar pendência",
    normativeReference: match && "reference" in match ? match.reference : undefined,
  };
}
