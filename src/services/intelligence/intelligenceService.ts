import { ClassificationCategory, Priority } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";
import { averageHours, getDirection, getVariationPercent, safePercent } from "@/services/intelligence/calculationService";
import { resolveIntelligencePeriod } from "@/services/intelligence/periodService";
import type {
  IntelligenceInsight,
  IntelligenceMetric,
  IntelligenceRanking,
  IntelligenceRankingItem,
  IntelligenceSnapshot,
  IntelligenceTrend,
  OperationalAlert,
} from "@/services/intelligence/types";

const MIN_TREND_RECORDS = 5;
const MIN_RELEVANT_VARIATION = 15;

type SnapshotInput = {
  preset?: string;
  start?: string;
  end?: string;
};

function inPeriod(start: Date, end: Date) {
  return { gte: start, lt: end };
}

function buildMetric(input: Omit<IntelligenceMetric, "variationPercent" | "direction"> & { previousValue?: number; minimumDelta?: number }): IntelligenceMetric {
  return {
    ...input,
    variationPercent: input.previousValue === undefined ? undefined : getVariationPercent(input.value, input.previousValue),
    direction: input.previousValue === undefined ? "INSUFFICIENT_DATA" : getDirection(input.value, input.previousValue, input.minimumDelta),
  };
}

function mapRankingItems<T extends { _count: Record<string, number> }>(
  rows: T[],
  total: number,
  getLabel: (row: T) => string,
  getCountKey: string,
  getMetadata?: (row: T) => Record<string, string | number | null>,
): IntelligenceRankingItem[] {
  return rows.map((row) => {
    const count = Number(row._count[getCountKey] ?? 0);
    return {
      label: getLabel(row),
      count,
      percent: safePercent(count, total),
      metadata: getMetadata?.(row),
    };
  });
}

function buildExecutiveSummary(snapshot: Omit<IntelligenceSnapshot, "executiveSummary">) {
  const deliveryMetric = snapshot.metrics.find((metric) => metric.key === "deliveries");
  const responseMetric = snapshot.metrics.find((metric) => metric.key === "answers");
  const responseRate = snapshot.metrics.find((metric) => metric.key === "responseRate");
  const criticalAnswers = snapshot.metrics.find((metric) => metric.key === "criticalAnswers");
  const openPendings = snapshot.metrics.find((metric) => metric.key === "openPendings");
  const overduePlans = snapshot.metrics.find((metric) => metric.key === "overdueActionPlans");
  const topCategory = snapshot.rankings.find((ranking) => ranking.key === "categories")?.items[0];
  const topDepartment = snapshot.rankings.find((ranking) => ranking.key === "departments")?.items[0];

  if (!snapshot.dataSufficiency.hasEnoughData) {
    return `No período ${snapshot.period.label.toLowerCase()}, há ${snapshot.dataSufficiency.actualRecords} registros analisáveis. Dados insuficientes para análise de tendência; acompanhe novos envios, respostas e pendências para gerar inteligência operacional confiável.`;
  }

  const parts = [
    `No período ${snapshot.period.label.toLowerCase()}, foram registrados ${deliveryMetric?.value ?? 0} envios e ${responseMetric?.value ?? 0} respostas, com taxa de participação de ${responseRate?.value ?? 0}%.`,
    `Foram identificadas ${criticalAnswers?.value ?? 0} respostas críticas e ${openPendings?.value ?? 0} pendências permanecem abertas.`,
  ];

  if (topCategory) parts.push(`A categoria ${topCategory.label} concentrou ${topCategory.percent}% dos registros classificados.`);
  if (topDepartment) parts.push(`O setor ${topDepartment.label} apresentou o maior volume de registros no período.`);
  if ((overduePlans?.value ?? 0) > 0) parts.push(`Existem ${overduePlans?.value} planos de ação vencidos que exigem atenção humana.`);

  return parts.join(" ");
}

function buildInsights(params: {
  periodLabel: string;
  metrics: IntelligenceMetric[];
  trends: IntelligenceTrend[];
  rankings: IntelligenceRanking[];
}): IntelligenceInsight[] {
  const insights: IntelligenceInsight[] = [];
  const overduePlans = params.metrics.find((metric) => metric.key === "overdueActionPlans");
  const responseRate = params.metrics.find((metric) => metric.key === "responseRate");
  const topCategory = params.rankings.find((ranking) => ranking.key === "categories")?.items[0];
  const recurrence = params.rankings.find((ranking) => ranking.key === "subcategories")?.items.find((item) => item.count >= 3);
  const relevantTrend = params.trends.find((trend) => trend.direction === "UP" && (trend.variationPercent ?? 0) >= MIN_RELEVANT_VARIATION);

  if (overduePlans && overduePlans.value > 0) {
    insights.push({
      ruleCode: "ACTION_PLAN_OVERDUE",
      title: "Planos de ação vencidos",
      description: `Existem ${overduePlans.value} planos de ação vencidos no período analisado.`,
      severity: overduePlans.value >= 3 ? "HIGH" : "ATTENTION",
      category: "Plano de ação",
      period: params.periodLabel,
      dataUsed: `${overduePlans.recordCount} planos abertos ou em andamento.`,
      recommendation: "Verificar responsáveis, evidências pendentes e necessidade de repriorização pelo técnico.",
      href: "/pendencias",
    } as IntelligenceInsight);
  }

  if (responseRate && responseRate.direction === "DOWN" && (responseRate.variationPercent ?? 0) <= -10) {
    insights.push({
      ruleCode: "RESPONSE_RATE_DROP",
      title: "Queda na taxa de resposta",
      description: `A taxa de resposta caiu para ${responseRate.value}% em comparação ao período anterior.`,
      severity: "ATTENTION",
      category: "Participação",
      dataUsed: responseRate.explanation,
      recommendation: "Avaliar comunicação com equipes, horários de envio e setores com menor participação.",
      href: "/envios",
    });
  }

  if (topCategory && topCategory.percent >= 60 && topCategory.count >= MIN_TREND_RECORDS) {
    insights.push({
      ruleCode: "CATEGORY_CONCENTRATION",
      title: "Concentração de categoria",
      description: `${topCategory.percent}% dos registros classificados pertencem à categoria ${topCategory.label}.`,
      severity: topCategory.label === "INCIDENT" || topCategory.label === "NEAR_MISS" ? "HIGH" : "ATTENTION",
      category: topCategory.label,
      dataUsed: `${topCategory.count} de ${params.rankings.find((ranking) => ranking.key === "categories")?.total ?? 0} registros classificados.`,
      recommendation: "Avaliar se há necessidade de inspeção, DDS ou revisão de processo com análise humana.",
      href: "/relatorios",
    });
  }

  if (recurrence) {
    insights.push({
      ruleCode: "SUBCATEGORY_RECURRENCE",
      title: "Tema reincidente",
      description: `${recurrence.label} apareceu ${recurrence.count} vezes no período.`,
      severity: recurrence.count >= 5 ? "HIGH" : "ATTENTION",
      category: "Reincidência",
      dataUsed: `${recurrence.count} classificações com mesma subcategoria.`,
      recommendation: "Verificar se há causa recorrente e registrar ação preventiva quando aplicável.",
      href: "/inteligencia",
    });
  }

  if (relevantTrend) {
    insights.push({
      ruleCode: "RELEVANT_UPWARD_TREND",
      title: "Tendência de aumento relevante",
      description: `${relevantTrend.label} aumentou ${relevantTrend.variationPercent}% em relação ao período anterior.`,
      severity: "ATTENTION",
      category: "Tendência",
      dataUsed: `${relevantTrend.currentValue} registros atuais contra ${relevantTrend.previousValue} anteriores.`,
      recommendation: "Priorizar análise do técnico antes de definir ação operacional.",
      href: "/inteligencia",
    });
  }

  if (insights.length === 0) {
    insights.push({
      ruleCode: "NO_RELEVANT_INSIGHT",
      title: "Sem alerta relevante no período",
      description: "Os dados atuais não atingiram os limites mínimos para gerar insight operacional relevante.",
      severity: "INFO",
      category: "Dados",
      dataUsed: "Foram aplicadas regras determinísticas de volume, variação e concentração.",
      recommendation: "Continuar acompanhando a operação e aumentar o volume de registros estruturados.",
    });
  }

  return insights;
}

function buildAlerts(metrics: IntelligenceMetric[], trends: IntelligenceTrend[], generatedAt: Date): OperationalAlert[] {
  const alerts: OperationalAlert[] = [];
  const criticalPendings = metrics.find((metric) => metric.key === "criticalPendings");
  const overduePlans = metrics.find((metric) => metric.key === "overdueActionPlans");
  const responseRate = metrics.find((metric) => metric.key === "responseRate");

  if ((criticalPendings?.value ?? 0) > 0) {
    alerts.push({
      severity: "HIGH",
      origin: "Pendências",
      message: `${criticalPendings?.value} pendências críticas abertas.`,
      recommendedAction: "Priorizar análise e plano de ação pelo técnico responsável.",
      href: "/pendencias",
      calculatedAt: generatedAt,
    });
  }

  if ((overduePlans?.value ?? 0) > 0) {
    alerts.push({
      severity: "ATTENTION",
      origin: "Planos de ação",
      message: `${overduePlans?.value} planos de ação vencidos.`,
      recommendedAction: "Verificar responsáveis e evidências de conclusão.",
      href: "/pendencias",
      calculatedAt: generatedAt,
    });
  }

  if (responseRate?.direction === "DOWN" && (responseRate.variationPercent ?? 0) <= -10) {
    alerts.push({
      severity: "ATTENTION",
      origin: "Participação",
      message: `Taxa de resposta caiu ${Math.abs(responseRate.variationPercent ?? 0)}% em relação ao período anterior.`,
      recommendedAction: "Avaliar setores sem resposta e ajustar rotina de comunicação.",
      href: "/envios",
      calculatedAt: generatedAt,
    });
  }

  for (const trend of trends.filter((item) => item.direction === "UP" && (item.variationPercent ?? 0) >= 30).slice(0, 2)) {
    alerts.push({
      severity: "ATTENTION",
      origin: "Tendência",
      message: `${trend.label} aumentou ${trend.variationPercent}% no período.`,
      recommendedAction: "Investigar concentração e recorrência antes de definir intervenção.",
      href: "/inteligencia",
      calculatedAt: generatedAt,
    });
  }

  return alerts;
}

export async function getIntelligenceSnapshot(input?: SnapshotInput): Promise<IntelligenceSnapshot> {
  const company = await getCurrentCompany();
  const period = resolveIntelligencePeriod(input);
  const generatedAt = new Date();

  if (!company) {
    return {
      period,
      metrics: [],
      trends: [],
      rankings: [],
      alerts: [],
      insights: [],
      executiveSummary: "Nenhuma empresa encontrada. Configure o ambiente antes de gerar inteligência operacional.",
      generatedAt,
      dataSufficiency: {
        hasEnoughData: false,
        minimumRecords: MIN_TREND_RECORDS,
        actualRecords: 0,
        message: "Sem empresa ativa para análise.",
      },
    };
  }

  const currentCreatedAt = inPeriod(period.start, period.end);
  const previousCreatedAt = inPeriod(period.previousStart, period.previousEnd);
  const now = new Date();

  const [
    activeEmployees,
    deliveries,
    previousDeliveries,
    answers,
    previousAnswers,
    criticalAnswers,
    previousCriticalAnswers,
    openPendings,
    criticalPendings,
    overduePendings,
    openActionPlans,
    overdueActionPlans,
    doneActionPlans,
    classifications,
    pendingResolutionRows,
    responseRows,
    categoryRows,
    subcategoryRows,
    departmentRows,
    priorityRows,
    pendingTypeRows,
    participantRows,
    reporterRows,
  ] = await Promise.all([
    prisma.employee.count({ where: { companyId: company.id, active: true } }),
    prisma.messageDelivery.count({ where: { companyId: company.id, createdAt: currentCreatedAt } }),
    prisma.messageDelivery.count({ where: { companyId: company.id, createdAt: previousCreatedAt } }),
    prisma.answer.count({ where: { employee: { companyId: company.id }, receivedAt: currentCreatedAt } }),
    prisma.answer.count({ where: { employee: { companyId: company.id }, receivedAt: previousCreatedAt } }),
    prisma.answer.count({ where: { employee: { companyId: company.id }, receivedAt: currentCreatedAt, isCritical: true } }),
    prisma.answer.count({ where: { employee: { companyId: company.id }, receivedAt: previousCreatedAt, isCritical: true } }),
    prisma.pendingItem.count({ where: { companyId: company.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.pendingItem.count({ where: { companyId: company.id, status: { in: ["OPEN", "IN_PROGRESS"] }, priority: { in: [Priority.HIGH, Priority.CRITICAL] } } }),
    prisma.pendingItem.count({ where: { companyId: company.id, status: { in: ["OPEN", "IN_PROGRESS"] }, dueAt: { lt: now } } }),
    prisma.actionPlan.count({ where: { companyId: company.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.actionPlan.count({ where: { companyId: company.id, status: { in: ["OPEN", "IN_PROGRESS"] }, dueAt: { lt: now } } }),
    prisma.actionPlan.count({ where: { companyId: company.id, status: "DONE", completedAt: currentCreatedAt } }),
    prisma.classificationResult.count({ where: { companyId: company.id, createdAt: currentCreatedAt } }),
    prisma.pendingItem.findMany({ where: { companyId: company.id, resolvedAt: currentCreatedAt }, select: { createdAt: true, resolvedAt: true } }),
    prisma.messageDelivery.findMany({ where: { companyId: company.id, createdAt: currentCreatedAt, answer: { isNot: null } }, select: { sentAt: true, answer: { select: { receivedAt: true } } } }),
    prisma.classificationResult.groupBy({ by: ["category"], where: { companyId: company.id, createdAt: currentCreatedAt }, _count: { category: true }, orderBy: { _count: { category: "desc" } }, take: 6 }),
    prisma.classificationResult.groupBy({ by: ["subcategory"], where: { companyId: company.id, createdAt: currentCreatedAt, subcategory: { not: null } }, _count: { subcategory: true }, orderBy: { _count: { subcategory: "desc" } }, take: 6 }),
    prisma.classificationResult.groupBy({ by: ["department"], where: { companyId: company.id, createdAt: currentCreatedAt, department: { not: null } }, _count: { department: true }, orderBy: { _count: { department: "desc" } }, take: 6 }),
    prisma.classificationResult.groupBy({ by: ["criticality"], where: { companyId: company.id, createdAt: currentCreatedAt }, _count: { criticality: true }, orderBy: { _count: { criticality: "desc" } }, take: 6 }),
    prisma.pendingItem.groupBy({ by: ["type"], where: { companyId: company.id, createdAt: currentCreatedAt }, _count: { type: true }, orderBy: { _count: { type: "desc" } }, take: 6 }),
    prisma.answer.groupBy({ by: ["employeeId"], where: { employee: { companyId: company.id }, receivedAt: currentCreatedAt }, _count: { employeeId: true }, orderBy: { _count: { employeeId: "desc" } }, take: 6 }),
    prisma.classificationResult.groupBy({ by: ["employeeId"], where: { companyId: company.id, createdAt: currentCreatedAt, employeeId: { not: null } }, _count: { employeeId: true }, orderBy: { _count: { employeeId: "desc" } }, take: 6 }),
  ]);

  const employeeIds = [...new Set([...participantRows.map((row) => row.employeeId), ...reporterRows.map((row) => row.employeeId).filter(Boolean) as string[]])];
  const employees = await prisma.employee.findMany({ where: { id: { in: employeeIds } }, select: { id: true, name: true, department: true } });
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]));

  const responseRate = safePercent(answers, deliveries);
  const previousResponseRate = safePercent(previousAnswers, previousDeliveries);
  const resolutionRate = safePercent(doneActionPlans, doneActionPlans + openActionPlans);
  const averageResponse = averageHours(responseRows.map((row) => ({ start: row.sentAt, end: row.answer?.receivedAt })));
  const averageResolution = averageHours(pendingResolutionRows.map((row) => ({ start: row.createdAt, end: row.resolvedAt })));

  const metrics: IntelligenceMetric[] = [
    buildMetric({ key: "activeEmployees", label: "Colaboradores ativos", value: activeEmployees, source: "Employee", recordCount: activeEmployees, explanation: "Colaboradores ativos cadastrados na empresa." }),
    buildMetric({ key: "deliveries", label: "Envios", value: deliveries, previousValue: previousDeliveries, source: "MessageDelivery", recordCount: deliveries, explanation: `${deliveries} envios no período contra ${previousDeliveries} no período anterior.` }),
    buildMetric({ key: "answers", label: "Respostas", value: answers, previousValue: previousAnswers, source: "Answer", recordCount: answers, explanation: `${answers} respostas recebidas no período.` }),
    buildMetric({ key: "responseRate", label: "Taxa de resposta", value: responseRate, previousValue: previousResponseRate, unit: "%", source: "MessageDelivery + Answer", recordCount: deliveries, explanation: `${answers} respostas para ${deliveries} envios.` }),
    buildMetric({ key: "nonResponses", label: "Não respondidos", value: Math.max(0, deliveries - answers), previousValue: Math.max(0, previousDeliveries - previousAnswers), source: "MessageDelivery + Answer", recordCount: deliveries, explanation: "Envios do período que ainda não possuem resposta." }),
    buildMetric({ key: "criticalAnswers", label: "Respostas críticas", value: criticalAnswers, previousValue: previousCriticalAnswers, source: "Answer", recordCount: criticalAnswers, explanation: "Respostas marcadas como críticas pelo motor determinístico." }),
    buildMetric({ key: "openPendings", label: "Pendências abertas", value: openPendings, source: "PendingItem", recordCount: openPendings, explanation: "Pendências abertas ou em andamento no momento da análise." }),
    buildMetric({ key: "criticalPendings", label: "Pendências críticas", value: criticalPendings, source: "PendingItem", recordCount: criticalPendings, explanation: "Pendências abertas com prioridade alta ou crítica." }),
    buildMetric({ key: "overduePendings", label: "Pendências vencidas", value: overduePendings, source: "PendingItem", recordCount: overduePendings, explanation: "Pendências abertas com prazo vencido." }),
    buildMetric({ key: "openActionPlans", label: "Planos abertos", value: openActionPlans, source: "ActionPlan", recordCount: openActionPlans, explanation: "Planos de ação abertos ou em andamento." }),
    buildMetric({ key: "overdueActionPlans", label: "Planos vencidos", value: overdueActionPlans, source: "ActionPlan", recordCount: overdueActionPlans, explanation: "Planos de ação abertos com prazo vencido." }),
    buildMetric({ key: "doneActionPlans", label: "Planos concluídos", value: doneActionPlans, source: "ActionPlan", recordCount: doneActionPlans, explanation: "Planos concluídos dentro do período." }),
    buildMetric({ key: "averageResponseHours", label: "Tempo médio de resposta", value: averageResponse, unit: "h", source: "MessageDelivery + Answer", recordCount: responseRows.length, explanation: "Média entre envio e resposta para envios respondidos no período." }),
    buildMetric({ key: "averageResolutionHours", label: "Tempo médio de resolução", value: averageResolution, unit: "h", source: "PendingItem", recordCount: pendingResolutionRows.length, explanation: "Média entre criação e resolução de pendências resolvidas no período." }),
    buildMetric({ key: "resolutionRate", label: "Taxa de resolução", value: resolutionRate, unit: "%", source: "ActionPlan", recordCount: doneActionPlans + openActionPlans, explanation: "Planos concluídos sobre planos concluídos, abertos e em andamento." }),
    buildMetric({ key: "recurrences", label: "Reincidências", value: subcategoryRows.filter((row) => row._count.subcategory >= 3).length, source: "ClassificationResult", recordCount: subcategoryRows.length, explanation: "Subcategorias repetidas três ou mais vezes no período." }),
  ];

  const categoryTotal = categoryRows.reduce((sum, row) => sum + row._count.category, 0);
  const subcategoryTotal = subcategoryRows.reduce((sum, row) => sum + row._count.subcategory, 0);
  const departmentTotal = departmentRows.reduce((sum, row) => sum + row._count.department, 0);
  const priorityTotal = priorityRows.reduce((sum, row) => sum + row._count.criticality, 0);
  const pendingTypeTotal = pendingTypeRows.reduce((sum, row) => sum + row._count.type, 0);
  const participantTotal = participantRows.reduce((sum, row) => sum + row._count.employeeId, 0);
  const reporterTotal = reporterRows.reduce((sum, row) => sum + row._count.employeeId, 0);

  const rankings: IntelligenceRanking[] = [
    { key: "categories", title: "Categorias mais frequentes", source: "ClassificationResult", total: categoryTotal, items: mapRankingItems(categoryRows, categoryTotal, (row) => row.category, "category") },
    { key: "subcategories", title: "Temas reincidentes", source: "ClassificationResult", total: subcategoryTotal, items: mapRankingItems(subcategoryRows, subcategoryTotal, (row) => row.subcategory ?? "Sem subcategoria", "subcategory") },
    { key: "departments", title: "Setores com mais registros", source: "ClassificationResult", total: departmentTotal, items: mapRankingItems(departmentRows, departmentTotal, (row) => row.department ?? "Sem setor", "department") },
    { key: "priorities", title: "Volume por prioridade", source: "ClassificationResult", total: priorityTotal, items: mapRankingItems(priorityRows, priorityTotal, (row) => row.criticality, "criticality") },
    { key: "pendingTypes", title: "Pendências por tipo", source: "PendingItem", total: pendingTypeTotal, items: mapRankingItems(pendingTypeRows, pendingTypeTotal, (row) => row.type, "type") },
    {
      key: "participation",
      title: "Colaboradores com maior participação",
      source: "Answer",
      total: participantTotal,
      note: "Maior volume de respostas pode indicar engajamento, não problema individual.",
      items: participantRows.map((row) => {
        const employee = employeeMap.get(row.employeeId);
        return { label: employee?.name ?? "Colaborador", count: row._count.employeeId, percent: safePercent(row._count.employeeId, participantTotal), metadata: { department: employee?.department ?? null } };
      }),
    },
    {
      key: "reportsByEmployee",
      title: "Colaboradores com mais relatos classificados",
      source: "ClassificationResult",
      total: reporterTotal,
      note: "Este ranking não deve ser usado como avaliação punitiva.",
      items: reporterRows.map((row) => {
        const employee = row.employeeId ? employeeMap.get(row.employeeId) : null;
        return { label: employee?.name ?? "Colaborador", count: row._count.employeeId, percent: safePercent(row._count.employeeId, reporterTotal), metadata: { department: employee?.department ?? null } };
      }),
    },
  ];

  const trendCategories = [ClassificationCategory.EPI, ClassificationCategory.UNSAFE_CONDITION, ClassificationCategory.NEAR_MISS, ClassificationCategory.INCIDENT];
  const categoryTrends = await Promise.all(trendCategories.map(async (category) => {
    const [current, previous] = await Promise.all([
      prisma.classificationResult.count({ where: { companyId: company.id, category, createdAt: currentCreatedAt } }),
      prisma.classificationResult.count({ where: { companyId: company.id, category, createdAt: previousCreatedAt } }),
    ]);
    const enough = current + previous >= MIN_TREND_RECORDS && previous > 0;
    return {
      key: `category:${category}`,
      label: category,
      currentValue: current,
      previousValue: previous,
      variationPercent: enough ? getVariationPercent(current, previous) : undefined,
      direction: enough ? getDirection(current, previous, MIN_RELEVANT_VARIATION) : "INSUFFICIENT_DATA",
      explanation: enough ? `${current} registros atuais contra ${previous} anteriores.` : "Dados insuficientes para análise de tendência.",
      recordCount: current + previous,
    } satisfies IntelligenceTrend;
  }));

  const responseTrend: IntelligenceTrend = {
    key: "responseRate",
    label: "Taxa de resposta",
    currentValue: responseRate,
    previousValue: previousResponseRate,
    variationPercent: previousDeliveries > 0 ? Math.round((responseRate - previousResponseRate) * 10) / 10 : undefined,
    direction: previousDeliveries > 0 ? (Math.abs(responseRate - previousResponseRate) < 5 ? "STABLE" : responseRate > previousResponseRate ? "UP" : "DOWN") : "INSUFFICIENT_DATA",
    explanation: previousDeliveries > 0 ? `${responseRate}% no período atual contra ${previousResponseRate}% no período anterior.` : "Dados insuficientes para comparar taxa de resposta.",
    recordCount: deliveries + previousDeliveries,
  };

  const trends = [...categoryTrends, responseTrend].sort((a, b) => Math.abs(b.variationPercent ?? 0) - Math.abs(a.variationPercent ?? 0));
  const dataSufficiency = {
    hasEnoughData: deliveries + answers + classifications >= MIN_TREND_RECORDS,
    minimumRecords: MIN_TREND_RECORDS,
    actualRecords: deliveries + answers + classifications,
    message: deliveries + answers + classifications >= MIN_TREND_RECORDS ? "Volume mínimo atingido para leitura operacional." : "Dados insuficientes para análise de tendência.",
  };
  const alerts = buildAlerts(metrics, trends, generatedAt);
  const insights = buildInsights({ periodLabel: period.label, metrics, trends, rankings });
  const baseSnapshot = { period, metrics, trends, rankings, alerts, insights, generatedAt, dataSufficiency };

  return {
    ...baseSnapshot,
    executiveSummary: buildExecutiveSummary(baseSnapshot),
  };
}
