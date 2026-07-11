export type WhatsAppSendTextInput = {
  to: string;
  message: string;
};

export type WhatsAppSendTemplateInput = WhatsAppSendTextInput & {
  templateName: string;
  languageCode?: string;
  components?: unknown[];
};

export type WhatsAppSendInteractiveInput = WhatsAppSendTextInput & {
  interactive: unknown;
};

export type WhatsAppMediaMetadataInput = {
  mediaId: string;
};

export type WhatsAppProviderResult = {
  provider: "SIMULATED" | "META";
  to: string;
  message: string;
  externalId: string;
  status: "queued" | "sent" | "failed";
  safeError?: string;
};

export type WhatsAppProvider = {
  name: "SIMULATED" | "META";
  sendTextMessage(input: WhatsAppSendTextInput): Promise<WhatsAppProviderResult>;
  sendTemplateMessage(input: WhatsAppSendTemplateInput): Promise<WhatsAppProviderResult>;
  sendInteractiveMessage(input: WhatsAppSendInteractiveInput): Promise<WhatsAppProviderResult>;
  markMessageAsRead(externalMessageId: string): Promise<void>;
  downloadMediaMetadata(input: WhatsAppMediaMetadataInput): Promise<unknown>;
};
