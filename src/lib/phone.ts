export type NormalizedPhoneResult =
  | {
      ok: true;
      value: string;
      countryCode: string;
      nationalNumber: string;
    }
  | {
      ok: false;
      reason: string;
    };

function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

function validE164Digits(digits: string) {
  return digits.length >= 8 && digits.length <= 15;
}

export function normalizePhoneToE164(input: string, defaultCountryCode = "55"): NormalizedPhoneResult {
  const raw = input.trim();
  if (!raw) {
    return { ok: false, reason: "Telefone vazio." };
  }

  const hasExplicitPlus = raw.startsWith("+");
  const digits = onlyDigits(raw);

  if (!digits) {
    return { ok: false, reason: "Telefone sem dígitos." };
  }

  if (hasExplicitPlus) {
    if (!validE164Digits(digits)) {
      return { ok: false, reason: "Telefone internacional fora do tamanho permitido." };
    }

    return {
      ok: true,
      value: `+${digits}`,
      countryCode: digits.slice(0, Math.max(1, digits.length - 11)),
      nationalNumber: digits.slice(Math.max(1, digits.length - 11)),
    };
  }

  if (digits.startsWith(defaultCountryCode) && (digits.length === 12 || digits.length === 13)) {
    return {
      ok: true,
      value: `+${digits}`,
      countryCode: defaultCountryCode,
      nationalNumber: digits.slice(defaultCountryCode.length),
    };
  }

  if (defaultCountryCode === "55" && (digits.length === 10 || digits.length === 11)) {
    return {
      ok: true,
      value: `+55${digits}`,
      countryCode: "55",
      nationalNumber: digits,
    };
  }

  return {
    ok: false,
    reason: "Telefone ambíguo. Informe no formato internacional, por exemplo +5511999999999.",
  };
}

export function normalizePhoneOrThrow(input: string) {
  const normalized = normalizePhoneToE164(input);
  if (!normalized.ok) {
    throw new Error(normalized.reason);
  }
  return normalized.value;
}
