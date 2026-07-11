import assert from "node:assert/strict";
import test from "node:test";
import { averageHours, getDirection, getVariationPercent, safePercent } from "@/services/intelligence/calculationService";
import { resolveIntelligencePeriod } from "@/services/intelligence/periodService";

test("calcula taxa percentual com arredondamento seguro", () => {
  assert.equal(safePercent(8, 10), 80);
  assert.equal(safePercent(1, 3), 33.3);
  assert.equal(safePercent(5, 0), 0);
});

test("calcula variação entre períodos sem dividir por zero", () => {
  assert.equal(getVariationPercent(15, 10), 50);
  assert.equal(getVariationPercent(5, 10), -50);
  assert.equal(getVariationPercent(10, 0), undefined);
});

test("classifica direção de tendência com limite mínimo", () => {
  assert.equal(getDirection(110, 100, 5), "UP");
  assert.equal(getDirection(90, 100, 5), "DOWN");
  assert.equal(getDirection(103, 100, 5), "STABLE");
  assert.equal(getDirection(10, 0, 5), "INSUFFICIENT_DATA");
});

test("calcula média de horas ignorando datas incompletas ou invertidas", () => {
  const start = new Date("2026-07-10T08:00:00.000Z");
  const end = new Date("2026-07-10T10:30:00.000Z");

  assert.equal(averageHours([{ start, end }, { start: null, end }, { start: end, end: start }]), 2.5);
});

test("resolve período de 7 dias e período anterior equivalente", () => {
  const now = new Date("2026-07-10T15:00:00.000Z");
  const period = resolveIntelligencePeriod({ preset: "7d" }, now);

  assert.equal(period.preset, "7d");
  assert.equal(period.label, "Últimos 7 dias");
  assert.equal(period.end.getTime() - period.start.getTime(), period.previousEnd.getTime() - period.previousStart.getTime());
});

test("resolve período personalizado válido", () => {
  const period = resolveIntelligencePeriod({ preset: "custom", start: "2026-07-01", end: "2026-07-05" }, new Date("2026-07-10T15:00:00.000Z"));
  const localEnd = new Date(period.end.getTime() - 1);

  assert.equal(period.preset, "custom");
  assert.equal(period.start.getFullYear(), 2026);
  assert.equal(period.start.getMonth(), 6);
  assert.equal(period.start.getDate(), 1);
  assert.equal(localEnd.getFullYear(), 2026);
  assert.equal(localEnd.getMonth(), 6);
  assert.equal(localEnd.getDate(), 5);
});

test("normaliza preset inválido para 7 dias", () => {
  const period = resolveIntelligencePeriod({ preset: "semana" }, new Date("2026-07-10T15:00:00.000Z"));

  assert.equal(period.preset, "7d");
  assert.equal(period.label, "Últimos 7 dias");
});
