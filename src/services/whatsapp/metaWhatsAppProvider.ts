import { getWhatsAppConfig, maskSecret } from "@/lib/env";
import type {
  WhatsAppMediaMetadataInput,
  WhatsAppProvider,
  WhatsAppProviderResult,
  WhatsAppSendInteractiveInput,
  WhatsAppSendTemplateInput,
  WhatsAppSendTextInput,
} from "@/services/whatsapp/types";

type MetaErrorBody = {
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
  };
};

function safeMetaError(status: number, body: MetaErrorBody | unknown) {
  if (typeof body === "object" && body && "error" in body) {
    const error = (body as MetaErrorBody).error;
    const code = error?.code ? ` code=${error.code}` : "";
    const subcode = error?.error_subcode ? ` subcode=${error.error_subcode}` : "";
    return `Meta API retornou HTTP ${status}.${code}${subcode}`;
  }

  return `Meta API retornou HTTP ${status}.`;
}

function buildResult(to: string, message: string, externalId: string): WhatsAppProviderResult {
  return {
    provider: "META",
    to,
    message,
    externalId,
    status: "queued",
  };
}

function toMetaRecipient(value: string) {
  return value.replace(/\D/g, "");
}

export class MetaWhatsAppProvider implements WhatsAppProvider {
  name = "META" as const;

  private get config() {
    const config = getWhatsAppConfig();
    if (!config.meta) {
      throw new Error("Credenciais da Meta não configuradas.");
    }
    return config.meta;
  }

  private async postGraph(path: string, body: unknown) {
    const config = this.config;
    const url = `https://graph.facebook.com/${config.apiVersion}/${path}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.warn("Falha segura na Meta Cloud API", {
        phoneNumberId: config.phoneNumberId,
        token: maskSecret(config.accessToken),
        error: safeMetaError(response.status, payload),
      });
      throw new Error(safeMetaError(response.status, payload));
    }

    return payload;
  }

  async sendTextMessage({ to, message }: WhatsAppSendTextInput) {
    const config = this.config;
    const payload = await this.postGraph(`${config.phoneNumberId}/messages`, {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: toMetaRecipient(to),
      type: "text",
      text: {
        preview_url: false,
        body: message,
      },
    });
    const externalId = String(payload?.messages?.[0]?.id ?? "");

    return buildResult(to, message, externalId);
  }

  async sendTemplateMessage({ to, message, templateName, languageCode = "pt_BR", components }: WhatsAppSendTemplateInput) {
    const config = this.config;
    const payload = await this.postGraph(`${config.phoneNumberId}/messages`, {
      messaging_product: "whatsapp",
      to: toMetaRecipient(to),
      type: "template",
      template: {
        name: templateName,
        language: {
          code: languageCode,
        },
        components,
      },
    });
    const externalId = String(payload?.messages?.[0]?.id ?? "");

    return buildResult(to, message, externalId);
  }

  async sendInteractiveMessage({ to, message, interactive }: WhatsAppSendInteractiveInput) {
    const config = this.config;
    const payload = await this.postGraph(`${config.phoneNumberId}/messages`, {
      messaging_product: "whatsapp",
      to: toMetaRecipient(to),
      type: "interactive",
      interactive,
    });
    const externalId = String(payload?.messages?.[0]?.id ?? "");

    return buildResult(to, message, externalId);
  }

  async markMessageAsRead(externalMessageId: string) {
    const config = this.config;
    await this.postGraph(`${config.phoneNumberId}/messages`, {
      messaging_product: "whatsapp",
      status: "read",
      message_id: externalMessageId,
    });
  }

  async downloadMediaMetadata({ mediaId }: WhatsAppMediaMetadataInput) {
    const config = this.config;
    const response = await fetch(`https://graph.facebook.com/${config.apiVersion}/${mediaId}`, {
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
      },
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(safeMetaError(response.status, payload));
    }

    return payload;
  }
}
