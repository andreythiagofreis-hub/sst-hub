import { getWhatsAppProvider } from "@/services/whatsapp/providerFactory";
import type { WhatsAppProviderResult, WhatsAppSendTextInput } from "@/services/whatsapp/types";

export type { WhatsAppProvider, WhatsAppProviderResult } from "@/services/whatsapp/types";

export async function sendWhatsAppMessage({ to, message }: WhatsAppSendTextInput): Promise<WhatsAppProviderResult> {
  return getWhatsAppProvider().sendTextMessage({ to, message });
}

export async function sendWhatsAppTemplate(input: WhatsAppSendTextInput & { templateName: string }) {
  return getWhatsAppProvider().sendTemplateMessage(input);
}

export async function sendWhatsAppMediaRequest(input: WhatsAppSendTextInput & { mediaType: "foto" | "vídeo" }) {
  return getWhatsAppProvider().sendTextMessage({
    to: input.to,
    message: `${input.message} Por favor, envie um(a) ${input.mediaType} nesta conversa.`,
  });
}
