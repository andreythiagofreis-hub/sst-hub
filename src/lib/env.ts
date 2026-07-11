export type WhatsAppProviderMode = "simulated" | "meta";

type WhatsAppMetaConfig = {
  apiVersion: string;
  phoneNumberId: string;
  businessAccountId: string;
  accessToken: string;
  verifyToken: string;
  appSecret?: string;
};

export type WhatsAppConfig = {
  provider: WhatsAppProviderMode;
  appUrl?: string;
  meta?: WhatsAppMetaConfig;
};

const REQUIRED_META_KEYS = [
  "WHATSAPP_API_VERSION",
  "WHATSAPP_PHONE_NUMBER_ID",
  "WHATSAPP_BUSINESS_ACCOUNT_ID",
  "WHATSAPP_ACCESS_TOKEN",
  "WHATSAPP_VERIFY_TOKEN",
] as const;

function readEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function maskSecret(value: string | undefined) {
  if (!value) return "";
  if (value.length <= 8) return "****";
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

export function getWhatsAppProviderMode(): WhatsAppProviderMode {
  const provider = readEnv("WHATSAPP_PROVIDER")?.toLowerCase();
  return provider === "meta" ? "meta" : "simulated";
}

export function getWhatsAppConfig(): WhatsAppConfig {
  const provider = getWhatsAppProviderMode();
  const appUrl = readEnv("NEXT_PUBLIC_APP_URL");

  if (provider !== "meta") {
    return { provider, appUrl };
  }

  const missing = REQUIRED_META_KEYS.filter((key) => !readEnv(key));
  if (missing.length > 0) {
    throw new Error(`Configuração WhatsApp Meta incompleta: ${missing.join(", ")}.`);
  }

  return {
    provider,
    appUrl,
    meta: {
      apiVersion: readEnv("WHATSAPP_API_VERSION") ?? "v23.0",
      phoneNumberId: readEnv("WHATSAPP_PHONE_NUMBER_ID") ?? "",
      businessAccountId: readEnv("WHATSAPP_BUSINESS_ACCOUNT_ID") ?? "",
      accessToken: readEnv("WHATSAPP_ACCESS_TOKEN") ?? "",
      verifyToken: readEnv("WHATSAPP_VERIFY_TOKEN") ?? "",
      appSecret: readEnv("WHATSAPP_APP_SECRET"),
    },
  };
}

export function getWhatsAppVerifyToken() {
  return readEnv("WHATSAPP_VERIFY_TOKEN");
}

export function getWhatsAppAppSecret() {
  return readEnv("WHATSAPP_APP_SECRET");
}
