import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";

export async function getReportSummary() {
  const company = await getCurrentCompany();
  if (!company) {
    return {
      deliveries: 0,
      answers: 0,
      pendings: 0,
      responseRate: 0,
    };
  }

  const [deliveries, answers, pendings] = await Promise.all([
    prisma.messageDelivery.count({ where: { companyId: company.id } }),
    prisma.answer.count({
      where: {
        employee: {
          companyId: company.id,
        },
      },
    }),
    prisma.pendingItem.count({ where: { companyId: company.id, status: "OPEN" } }),
  ]);

  return {
    deliveries,
    answers,
    pendings,
    responseRate: deliveries === 0 ? 0 : Math.round((answers / deliveries) * 100),
  };
}
