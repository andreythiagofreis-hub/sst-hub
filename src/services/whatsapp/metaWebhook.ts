import crypto from "node:crypto";
import type { WhatsAppExternalStatus } from "@prisma/client";
import { getWhatsAppAppSecret } from "@/lib/env";
import { normalizePhoneToE164 } from "@/lib/phone";

export type NormalizedWhatsAppInboundMessage = {
  kind: "message";
  externalEventId: string;
  externalMessageId: string;
  from: string;
  fromNormalized?: string;
  phoneNumberId?: string;
  text: string;
  messageType: "text" | "button" | "list" | "unsupported";
  contextMessageId?: string;
  receivedAt: Date;
};

export type NormalizedWhatsAppStatus = {
  kind: "status";
  externalEventId: string;
  externalMessageId: string;
  phoneNumberId?: string;
  status: WhatsAppExternalStatus;
  safeError?: string;
  timestamp: Date;
};

export type NormalizedWhatsAppEvent = NormalizedWhatsAppInboundMessage | NormalizedWhatsAppStatus;

type MetaWebhookPayload = {
  object?: string;
  entry?: Array<{
    changes?: Array<{
      value?: {
        metadata?: {
          phone_number_id?: string;
        };
        messages?: Array<Record<string, unknown>>;
        statuses?: Array<Record<string, unknown>>;
      };
    }>;
  }>;
};

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function timestampFromMeta(value: unknown) {
  const timestamp = Number(value);
  if (!Number.isFinite(timestamp)) return new Date();
  return new Date(timestamp * 1000);
}

function normalizeStatus(status: string | undefined): WhatsAppExternalStatus {
  if (status === "delivered") return "DELIVERED";
  if (status === "read") return "READ";
  if (status === "failed") return "FAILED";
  return "SENT";
}

function extractMessageText(message: Record<string, unknown>) {
  const type = asString(message.type);
  if (type === "text") {
    return {
      messageType: "text" as const,
      text: asString(asRecord(message.text).body) ?? "",
    };
  }

  if (type === "button") {
    const button = asRecord(message.button);
    return {
      messageType: "button" as const,
      text: asString(button.text) ?? asString(button.payload) ?? "",
    };
  }

  if (type === "interactive") {
    const interactive = asRecord(message.interactive);
    const interactiveType = asString(interactive.type);
    if (interactiveType === "button_reply") {
      const buttonReply = asRecord(interactive.button_reply);
      return {
        messageType: "button" as const,
        text: asString(buttonReply.title) ?? asString(buttonReply.id) ?? "",
      };
    }

    if (interactiveType === "list_reply") {
      const listReply = asRecord(interactive.list_reply);
      return {
        messageType: "list" as const,
        text: asString(listReply.title) ?? asString(listReply.id) ?? "",
      };
    }
  }

  return {
    messageType: "unsupported" as const,
    text: `[Tipo de mensagem não suportado nesta versão: ${type ?? "desconhecido"}]`,
  };
}

export function validateMetaSignature(rawBody: string, signatureHeader: string | null, appSecret = getWhatsAppAppSecret()) {
  if (!appSecret) return true;
  if (!signatureHeader?.startsWith("sha256=")) return false;

  const expected = `sha256=${crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex")}`;
  if (expected.length !== signatureHeader.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
}

export function normalizeMetaWebhookPayload(input: unknown): NormalizedWhatsAppEvent[] {
  const payload = asRecord(input) as MetaWebhookPayload;
  const events: NormalizedWhatsAppEvent[] = [];

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      const phoneNumberId = value?.metadata?.phone_number_id;

      for (const rawMessage of value?.messages ?? []) {
        const message = asRecord(rawMessage);
        const externalMessageId = asString(message.id);
        const from = asString(message.from);
        if (!externalMessageId || !from) continue;

        const text = extractMessageText(message);
        const normalizedPhone = normalizePhoneToE164(from);
        const context = asRecord(message.context);

        events.push({
          kind: "message",
          externalEventId: externalMessageId,
          externalMessageId,
          from,
          fromNormalized: normalizedPhone.ok ? normalizedPhone.value : undefined,
          phoneNumberId,
          text: text.text,
          messageType: text.messageType,
          contextMessageId: asString(context.id),
          receivedAt: timestampFromMeta(message.timestamp),
        });
      }

      for (const rawStatus of value?.statuses ?? []) {
        const status = asRecord(rawStatus);
        const externalMessageId = asString(status.id);
        const statusValue = asString(status.status);
        if (!externalMessageId) continue;

        const errors = Array.isArray(status.errors) ? status.errors : [];
        const firstError = asRecord(errors[0]);
        const safeError = firstError.code ? `Meta status failed code=${String(firstError.code)}` : undefined;
        const timestamp = timestampFromMeta(status.timestamp);

        events.push({
          kind: "status",
          externalEventId: `${externalMessageId}:${statusValue ?? "status"}:${timestamp.getTime()}`,
          externalMessageId,
          phoneNumberId,
          status: normalizeStatus(statusValue),
          safeError,
          timestamp,
        });
      }
    }
  }

  return events;
}
