import test from "node:test";
import assert from "node:assert/strict";
import { normalizePhoneToE164 } from "../src/lib/phone";

test("normaliza telefone brasileiro com DDD para E.164", () => {
  const result = normalizePhoneToE164("(11) 99999-0000");
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value, "+5511999990000");
  }
});

test("mantém telefone internacional explícito em E.164", () => {
  const result = normalizePhoneToE164("+1 415 555 2671");
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value, "+14155552671");
  }
});

test("não corrige telefone ambíguo de forma destrutiva", () => {
  const result = normalizePhoneToE164("1234567");
  assert.equal(result.ok, false);
});
