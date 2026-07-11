import assert from "node:assert/strict";
import test from "node:test";
import { qualifyQuestion } from "../src/services/questionQualificationService";

test("sugere EPI, NR-6 e prioridade alta por regra local", () => {
  const result = qualifyQuestion("Uso de EPI", "Você está utilizando todos os EPIs obrigatórios?");
  assert.equal(result.category, "EPI");
  assert.equal(result.normativeReference, "NR-6");
  assert.equal(result.priority, "HIGH");
});

test("sugere evidência quando o conteúdo solicita foto", () => {
  const result = qualifyQuestion("Inspeção", "Envie uma foto como evidência da proteção da máquina.");
  assert.equal(result.responseType, "EVIDENCE");
  assert.equal(result.requiresEvidence, true);
  assert.equal(result.normativeReference, "NR-12");
});

test("reconhece público organizacional citado no texto", () => {
  assert.match(qualifyQuestion("Rotina", "Verificação diária da macharia").audience, /Macharia/);
  assert.match(qualifyQuestion("Rotina", "Verificação diária da colagem").audience, /Colagem/);
});
