import type { IntelligencePeriod, PeriodPreset } from "@/services/intelligence/types";

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getLabel(preset: PeriodPreset, start: Date, end: Date) {
  if (preset === "today") return "Hoje";
  if (preset === "7d") return "Últimos 7 dias";
  if (preset === "30d") return "Últimos 30 dias";
  if (preset === "month") return "Mês atual";
  return `${start.toLocaleDateString("pt-BR")} a ${end.toLocaleDateString("pt-BR")}`;
}

export function resolveIntelligencePeriod(input?: { preset?: string; start?: string; end?: string }, now = new Date()): IntelligencePeriod {
  const requestedPreset = (input?.preset ?? "7d") as PeriodPreset;
  const preset: PeriodPreset = ["today", "7d", "30d", "month", "custom"].includes(requestedPreset) ? requestedPreset : "7d";
  const todayStart = startOfDay(now);
  let start: Date;
  let end: Date;

  if (preset === "today") {
    start = todayStart;
    end = addDays(todayStart, 1);
  } else if (preset === "30d") {
    end = addDays(todayStart, 1);
    start = addDays(end, -30);
  } else if (preset === "month") {
    start = startOfMonth(now);
    end = addDays(todayStart, 1);
  } else if (preset === "custom" && input?.start && input?.end) {
    start = startOfDay(new Date(`${input.start}T00:00:00`));
    end = addDays(startOfDay(new Date(`${input.end}T00:00:00`)), 1);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
      end = addDays(todayStart, 1);
      start = addDays(end, -7);
    }
  } else {
    end = addDays(todayStart, 1);
    start = addDays(end, -7);
  }

  const duration = end.getTime() - start.getTime();
  const previousEnd = start;
  const previousStart = new Date(start.getTime() - duration);

  return {
    preset,
    label: getLabel(preset, start, addDays(end, -1)),
    start,
    end,
    previousStart,
    previousEnd,
  };
}
