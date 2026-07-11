import { getWhatsAppProviderMode } from "@/lib/env";
import { MetaWhatsAppProvider } from "@/services/whatsapp/metaWhatsAppProvider";
import { SimulatedWhatsAppProvider } from "@/services/whatsapp/simulatedWhatsAppProvider";
import type { WhatsAppProvider } from "@/services/whatsapp/types";

export function getWhatsAppProvider(): WhatsAppProvider {
  const mode = getWhatsAppProviderMode();
  if (mode === "meta") {
    return new MetaWhatsAppProvider();
  }

  return new SimulatedWhatsAppProvider();
}

export function getWhatsAppProviderLabel() {
  return getWhatsAppProviderMode() === "meta" ? "WhatsApp real" : "Simulado";
}
