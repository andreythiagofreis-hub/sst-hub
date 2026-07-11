import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { GET } from "../src/app/api/webhooks/whatsapp/meta/route";
import { normalizeMetaWebhookPayload, validateMetaSignature } from "../src/services/whatsapp/metaWebhook";

test("webhook GET retorna challenge quando verify token confere", async () => {
  process.env.WHATSAPP_VERIFY_TOKEN = "verify_test";
  const request = new NextRequest("http://localhost:3000/api/webhooks/whatsapp/meta?hub.mode=subscribe&hub.verify_token=verify_test&hub.challenge=abc123");

  const response = await GET(request);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), "abc123");
});

test("validação de assinatura POST aceita HMAC SHA-256 válido", () => {
  const rawBody = JSON.stringify({ ok: true });
  const secret = "app_secret_test";
  const signature = `sha256=${crypto.createHmac("sha256", secret).update(rawBody).digest("hex")}`;

  assert.equal(validateMetaSignature(rawBody, signature, secret), true);
  assert.equal(validateMetaSignature(rawBody, "sha256=invalida", secret), false);
});

test("transforma payload Meta de texto, botão, lista e status em eventos internos", () => {
  const payload = {
    entry: [
      {
        changes: [
          {
            value: {
              metadata: { phone_number_id: "phone_123" },
              messages: [
                {
                  id: "wamid.text",
                  from: "5511999990000",
                  timestamp: "1783662000",
                  type: "text",
                  text: { body: "Estou sem luvas" },
                },
                {
                  id: "wamid.button",
                  from: "5511999990000",
                  timestamp: "1783662001",
                  type: "interactive",
                  interactive: { type: "button_reply", button_reply: { id: "sim", title: "SIM" } },
                },
                {
                  id: "wamid.list",
                  from: "5511999990000",
                  timestamp: "1783662002",
                  type: "interactive",
                  interactive: { type: "list_reply", list_reply: { id: "epi", title: "Falta de EPI" } },
                },
              ],
              statuses: [
                {
                  id: "wamid.out",
                  status: "delivered",
                  timestamp: "1783662003",
                },
              ],
            },
          },
        ],
      },
    ],
  };

  const events = normalizeMetaWebhookPayload(payload);

  assert.equal(events.length, 4);
  assert.equal(events[0]?.kind, "message");
  assert.equal(events[1]?.kind, "message");
  assert.equal(events[2]?.kind, "message");
  assert.equal(events[3]?.kind, "status");
  assert.equal(events[0]?.externalEventId, "wamid.text");
});
