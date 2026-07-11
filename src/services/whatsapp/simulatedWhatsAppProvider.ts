import type {
  WhatsAppMediaMetadataInput,
  WhatsAppProvider,
  WhatsAppProviderResult,
  WhatsAppSendInteractiveInput,
  WhatsAppSendTemplateInput,
  WhatsAppSendTextInput,
} from "@/services/whatsapp/types";

function result(to: string, message: string): WhatsAppProviderResult {
  return {
    provider: "SIMULATED",
    to,
    message,
    externalId: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    status: "sent",
  };
}

export class SimulatedWhatsAppProvider implements WhatsAppProvider {
  name = "SIMULATED" as const;

  async sendTextMessage({ to, message }: WhatsAppSendTextInput) {
    return result(to, message);
  }

  async sendTemplateMessage({ to, message, templateName }: WhatsAppSendTemplateInput) {
    return result(to, `[TEMPLATE:${templateName}] ${message}`);
  }

  async sendInteractiveMessage({ to, message }: WhatsAppSendInteractiveInput) {
    return result(to, `[INTERACTIVE] ${message}`);
  }

  async markMessageAsRead() {
    return undefined;
  }

  async downloadMediaMetadata({ mediaId }: WhatsAppMediaMetadataInput) {
    return {
      provider: this.name,
      mediaId,
      simulated: true,
    };
  }
}
