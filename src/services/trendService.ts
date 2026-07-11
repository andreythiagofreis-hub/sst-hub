import { ClassificationCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type TrendInsight = {
  label: string;
  message: string;
  percentChange: number;
};

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function getPercentChange(current: number, previous: number) {
  if (previous === 0 && current > 0) return 100;
  if (previous === 0) return 0;
  return Math.round(((current - previous) / previous) * 100);
}

export async function getTrendInsights(companyId: string): Promise<TrendInsight[]> {
  const currentStart = daysAgo(28);
  const previousStart = daysAgo(56);

  const categories = [ClassificationCategory.EPI, ClassificationCategory.UNSAFE_CONDITION, ClassificationCategory.NEAR_MISS, ClassificationCategory.INCIDENT];

  const insights = await Promise.all(
    categories.map(async (category) => {
      const [current, previous] = await Promise.all([
        prisma.classificationResult.count({
          where: {
            companyId,
            category,
            createdAt: { gte: currentStart },
          },
        }),
        prisma.classificationResult.count({
          where: {
            companyId,
            category,
            createdAt: {
              gte: previousStart,
              lt: currentStart,
            },
          },
        }),
      ]);

      const percentChange = getPercentChange(current, previous);

      return {
        label: category,
        message:
          percentChange >= 20
            ? `${category} subiu ${percentChange}% nos últimos 28 dias.`
            : `${category} está sem alta relevante nos últimos 28 dias.`,
        percentChange,
      };
    }),
  );

  return insights.sort((a, b) => b.percentChange - a.percentChange).slice(0, 3);
}

