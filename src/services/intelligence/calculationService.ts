import type { IntelligenceDirection } from "@/services/intelligence/types";

export function safePercent(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

export function getVariationPercent(current: number, previous: number) {
  if (previous <= 0) return undefined;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function getDirection(current: number, previous: number, minimumDelta = 5): IntelligenceDirection {
  if (previous <= 0) return "INSUFFICIENT_DATA";
  const variation = getVariationPercent(current, previous);
  if (variation === undefined) return "INSUFFICIENT_DATA";
  if (Math.abs(variation) < minimumDelta) return "STABLE";
  return variation > 0 ? "UP" : "DOWN";
}

export function averageHours(dates: Array<{ start?: Date | null; end?: Date | null }>) {
  const durations = dates
    .map((item) => item.start && item.end ? item.end.getTime() - item.start.getTime() : null)
    .filter((value): value is number => typeof value === "number" && value >= 0);

  if (durations.length === 0) return 0;
  const averageMs = durations.reduce((sum, value) => sum + value, 0) / durations.length;
  return Math.round((averageMs / 3_600_000) * 100) / 100;
}
