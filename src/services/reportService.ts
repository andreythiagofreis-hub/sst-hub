import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";

export async function getIntelligentReport() {
  const company = await getCurrentCompany();

  if (!company) {
    return {
      company: null,
      summary: {
        deliveries: 0,
        answers: 0,
        pendings: 0,
        responseRate: 0,
        overduePendings: 0,
        openActionPlans: 0,
      },
      topCategories: [],
      topDepartments: [],
      overduePendings: [],
      openActionPlans: [],
    };
  }

  const [deliveries, answers, pendings, overduePendingsCount, openActionPlans, topCategories, topDepartments, overduePendings] =
    await Promise.all([
      prisma.messageDelivery.count({ where: { companyId: company.id } }),
      prisma.answer.count({ where: { employee: { companyId: company.id } } }),
      prisma.pendingItem.count({ where: { companyId: company.id, status: "OPEN" } }),
      prisma.pendingItem.count({
        where: {
          companyId: company.id,
          status: "OPEN",
          dueAt: { lt: new Date() },
        },
      }),
      prisma.actionPlan.findMany({
        where: {
          companyId: company.id,
          status: { in: ["OPEN", "IN_PROGRESS"] },
        },
        include: { employee: true },
        orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
        take: 10,
      }),
      prisma.classificationResult.groupBy({
        by: ["category"],
        where: { companyId: company.id },
        _count: { category: true },
        orderBy: { _count: { category: "desc" } },
        take: 5,
      }),
      prisma.classificationResult.groupBy({
        by: ["department"],
        where: {
          companyId: company.id,
          department: { not: null },
        },
        _count: { department: true },
        orderBy: { _count: { department: "desc" } },
        take: 5,
      }),
      prisma.pendingItem.findMany({
        where: {
          companyId: company.id,
          status: "OPEN",
          dueAt: { lt: new Date() },
        },
        include: { employee: true },
        orderBy: { dueAt: "asc" },
        take: 10,
      }),
    ]);

  return {
    company,
    summary: {
      deliveries,
      answers,
      pendings,
      responseRate: deliveries === 0 ? 0 : Math.round((answers / deliveries) * 100),
      overduePendings: overduePendingsCount,
      openActionPlans: openActionPlans.length,
    },
    topCategories,
    topDepartments,
    overduePendings,
    openActionPlans,
  };
}

export async function buildOperationalCsv() {
  const report = await getIntelligentReport();
  const rows = [
    ["Indicador", "Valor"],
    ["Envios registrados", String(report.summary.deliveries)],
    ["Respostas recebidas", String(report.summary.answers)],
    ["Taxa de resposta", `${report.summary.responseRate}%`],
    ["Pendências abertas", String(report.summary.pendings)],
    ["Pendências vencidas", String(report.summary.overduePendings)],
    ["Planos de ação abertos", String(report.summary.openActionPlans)],
  ];

  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return rows.map((row) => row.map(escape).join(",")).join("\n");
}

