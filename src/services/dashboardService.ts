import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";
import { getTrendInsights } from "@/services/trendService";

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
}

export async function getDashboardData() {
  const company = await getCurrentCompany();

  if (!company) {
    return {
      company: null,
      stats: {
        activeEmployees: 0,
        activeQuestions: 0,
        todayDeliveries: 0,
        answeredToday: 0,
        responseRate: 0,
        openPendings: 0,
        criticalPendings: 0,
        unansweredToday: 0,
        criticalAnswersToday: 0,
      },
      healthStatus: {
        label: "Operação sem dados",
        description: "Configure a empresa e gere envios para iniciar o acompanhamento.",
        tone: "warning",
      },
      latestCriticalAnswer: null,
      latestAnswers: [],
      openPendings: [],
      latestHistoryEvents: [],
      trendInsights: [],
    };
  }

  const { start, end } = getTodayRange();

  const [
    activeEmployees,
    activeQuestions,
    todayDeliveries,
    answeredToday,
    unansweredToday,
    openPendingsCount,
    criticalPendings,
    criticalAnswersToday,
    latestAnswers,
    openPendings,
    latestHistoryEvents,
    trendInsights,
  ] = await Promise.all([
    prisma.employee.count({ where: { companyId: company.id, active: true } }),
    prisma.question.count({ where: { companyId: company.id, active: true } }),
    prisma.messageDelivery.count({
      where: {
        companyId: company.id,
        createdAt: {
          gte: start,
          lt: end,
        },
      },
    }),
    prisma.messageDelivery.count({
      where: {
        companyId: company.id,
        status: "ANSWERED",
        createdAt: {
          gte: start,
          lt: end,
        },
      },
    }),
    prisma.messageDelivery.count({
      where: {
        companyId: company.id,
        status: {
          in: ["PENDING", "SENT"],
        },
        createdAt: {
          gte: start,
          lt: end,
        },
      },
    }),
    prisma.pendingItem.count({ where: { companyId: company.id, status: "OPEN" } }),
    prisma.pendingItem.count({
      where: { companyId: company.id, status: "OPEN", priority: "CRITICAL" },
    }),
    prisma.answer.count({
      where: {
        isCritical: true,
        receivedAt: {
          gte: start,
          lt: end,
        },
        employee: {
          companyId: company.id,
        },
      },
    }),
    prisma.answer.findMany({
      where: {
        employee: {
          companyId: company.id,
        },
      },
      include: {
        employee: true,
        question: true,
      },
      orderBy: {
        receivedAt: "desc",
      },
      take: 5,
    }),
    prisma.pendingItem.findMany({
      where: {
        companyId: company.id,
        status: "OPEN",
      },
      include: {
        employee: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    }),
    prisma.historyEvent.findMany({
      where: {
        companyId: company.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 6,
    }),
    getTrendInsights(company.id),
  ]);

  const healthStatus =
    criticalPendings > 0
      ? {
          label: "Atenção crítica",
          description: "Existem pendências críticas que precisam de ação imediata.",
          tone: "critical",
        }
      : unansweredToday > 0
        ? {
            label: "Operação em acompanhamento",
            description: "Há colaboradores sem resposta hoje.",
            tone: "warning",
          }
        : {
            label: "Operação saudável",
            description: "A rotina do dia está sob controle.",
            tone: "healthy",
          };

  const latestCriticalAnswer = latestAnswers.find((answer) => answer.isCritical);

  return {
    company,
    healthStatus,
    latestCriticalAnswer,
    stats: {
      activeEmployees,
      activeQuestions,
      todayDeliveries,
      answeredToday,
      responseRate: todayDeliveries === 0 ? 0 : Math.round((answeredToday / todayDeliveries) * 100),
      openPendings: openPendingsCount,
      criticalPendings,
      unansweredToday,
      criticalAnswersToday,
    },
    latestAnswers,
    openPendings,
    latestHistoryEvents,
    trendInsights,
  };
}
