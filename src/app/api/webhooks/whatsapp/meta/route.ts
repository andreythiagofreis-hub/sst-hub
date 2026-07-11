import { NextRequest, NextResponse } from "next/server";
import { getWhatsAppVerifyToken } from "@/lib/env";
import { normalizeMetaWebhookPayload, validateMetaSignature } from "@/services/whatsapp/metaWebhook";
import { processWhatsAppWebhookEvent } from "@/services/whatsappInboundService";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = getWhatsAppVerifyToken();

  if (mode === "subscribe" && expectedToken && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Webhook não autorizado." }, { status: 403 });
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");

  if (!validateMetaSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Payload inválido." }, { status: 400 });
  }

  const events = normalizeMetaWebhookPayload(payload);
  for (const event of events) {
    await processWhatsAppWebhookEvent(event);
  }

  return NextResponse.json({ ok: true, received: events.length });
}
