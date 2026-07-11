import assert from "node:assert/strict";
import test from "node:test";
import { resolveJourneyConclusion, resolveJourneyDeliveryStatus } from "../src/services/deliveryJourneyService";

const delivery = (externalStatus: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED") => ({
  status: externalStatus === "FAILED" ? "FAILED" as const : "SENT" as const,
  externalStatus,
});

test("resume os estados oficiais de entrega sem inventar confirmação", () => {
  assert.equal(resolveJourneyDeliveryStatus([delivery("QUEUED")]), "QUEUED");
  assert.equal(resolveJourneyDeliveryStatus([delivery("SENT")]), "SENT");
  assert.equal(resolveJourneyDeliveryStatus([delivery("DELIVERED")]), "DELIVERED");
  assert.equal(resolveJourneyDeliveryStatus([delivery("READ")]), "READ");
  assert.equal(resolveJourneyDeliveryStatus([delivery("FAILED")]), "FAILED");
});

test("conclui automaticamente somente quando todas as respostas chegaram sem criticidade", () => {
  const receivedAt = new Date("2026-07-10T12:00:00.000Z");
  const result = resolveJourneyConclusion([{ answer: { receivedAt, isCritical: false }, pendingItems: [] }], []);
  assert.equal(result.type, "COMPLIANT");
  assert.deepEqual(result.completedAt, receivedAt);
});

test("mantém a jornada aguardando quando existe atendimento humano aberto", () => {
  const result = resolveJourneyConclusion(
    [{ answer: { receivedAt: new Date(), isCritical: true }, pendingItems: [] }],
    [{ status: "WAITING_TECHNICIAN", resolvedAt: null, updatedAt: new Date() }],
  );
  assert.equal(result.type, "HUMAN_PENDING");
});

test("sincroniza a conclusão com a conversa solucionada", () => {
  const resolvedAt = new Date("2026-07-10T14:00:00.000Z");
  const result = resolveJourneyConclusion(
    [{ answer: { receivedAt: new Date(), isCritical: true }, pendingItems: [] }],
    [{ status: "RESOLVED", resolvedAt, updatedAt: resolvedAt }],
  );
  assert.equal(result.type, "HUMAN_RESOLVED");
  assert.deepEqual(result.completedAt, resolvedAt);
});

test("uma conversa reaberta volta a aguardar resolução", () => {
  const result = resolveJourneyConclusion(
    [{ answer: null, pendingItems: [] }],
    [{ status: "OPEN", resolvedAt: null, updatedAt: new Date() }],
  );
  assert.equal(result.type, "HUMAN_PENDING");
});
