import test from "node:test";
import assert from "node:assert/strict";
import { MetaWhatsAppProvider } from "../src/services/whatsapp/metaWhatsAppProvider";

test("MetaWhatsAppProvider monta chamada oficial sem expor token no resultado", async () => {
  process.env.WHATSAPP_PROVIDER = "meta";
  process.env.WHATSAPP_API_VERSION = "v23.0";
  process.env.WHATSAPP_PHONE_NUMBER_ID = "phone_123";
  process.env.WHATSAPP_BUSINESS_ACCOUNT_ID = "waba_123";
  process.env.WHATSAPP_ACCESS_TOKEN = "EAAB_TOKEN_TEST";
  process.env.WHATSAPP_VERIFY_TOKEN = "verify_test";

  const calls: Array<{ url: string; init: RequestInit }> = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return Response.json({ messages: [{ id: "wamid.sent" }] });
  }) as typeof fetch;

  try {
    const provider = new MetaWhatsAppProvider();
    const result = await provider.sendTextMessage({ to: "+5511999990000", message: "Teste" });

    assert.equal(result.provider, "META");
    assert.equal(result.externalId, "wamid.sent");
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.url, "https://graph.facebook.com/v23.0/phone_123/messages");
    assert.doesNotMatch(JSON.stringify(result), /EAAB_TOKEN_TEST/);
  } finally {
    globalThis.fetch = originalFetch;
    process.env.WHATSAPP_PROVIDER = "simulated";
  }
});
