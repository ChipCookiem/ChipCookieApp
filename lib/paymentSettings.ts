import { isAdminEmail, userIsDatabaseAdmin } from "./admin";
import { PAYMENT_CASHAPP, PAYMENT_ZELLE } from "./orderRules";
import { getSessionSafe, supabase } from "./supabase";

export const PAYMENT_SETTINGS_ID = 1;

export type PaymentSettings = {
  zelle: string;
  cashapp: string;
};

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  zelle: PAYMENT_ZELLE,
  cashapp: PAYMENT_CASHAPP,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCashAppTag(value: string): string | null {
  if (!value.trim()) {
    return "Enter a Cash App tag.";
  }
  return null;
}

export function validateZelle(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Enter a Zelle phone number or email.";
  }
  if (EMAIL_PATTERN.test(trimmed)) {
    return null;
  }
  const digits = trimmed.replace(/\D/g, "");
  const looksLikePhone = /^[\d\s()+.\-]+$/.test(trimmed);
  if (looksLikePhone && digits.length >= 10 && digits.length <= 15) {
    return null;
  }
  return "Zelle must be a phone number or email address.";
}

export function validatePaymentSettings(
  settings: PaymentSettings,
): string | null {
  return validateZelle(settings.zelle) ?? validateCashAppTag(settings.cashapp);
}

function normalizePaymentSettings(
  row?: { zelle?: string | null; cashapp?: string | null } | null,
): PaymentSettings {
  return {
    zelle: row?.zelle?.trim() || DEFAULT_PAYMENT_SETTINGS.zelle,
    cashapp: row?.cashapp?.trim() || DEFAULT_PAYMENT_SETTINGS.cashapp,
  };
}

/** Loads saved checkout payment details. Missing rows use the current defaults. */
export async function loadPaymentSettings(): Promise<PaymentSettings> {
  try {
    const { data, error } = await supabase
      .from("payment_settings")
      .select("zelle, cashapp")
      .eq("id", PAYMENT_SETTINGS_ID)
      .maybeSingle();
    if (error || !data) {
      return { ...DEFAULT_PAYMENT_SETTINGS };
    }
    return normalizePaymentSettings(
      data as { zelle?: string | null; cashapp?: string | null },
    );
  } catch {
    return { ...DEFAULT_PAYMENT_SETTINGS };
  }
}

async function callerMayEditPaymentSettings() {
  const { data } = await getSessionSafe();
  const user = data.session?.user;
  if (!user?.id || !isAdminEmail(user.email)) {
    return false;
  }
  return userIsDatabaseAdmin(user.id);
}

export async function savePaymentSettings(
  settings: PaymentSettings,
): Promise<{
  data: PaymentSettings | null;
  error: { message: string } | null;
}> {
  const validationError = validatePaymentSettings(settings);
  if (validationError) {
    return { data: null, error: { message: validationError } };
  }

  const allowed = await callerMayEditPaymentSettings();
  if (!allowed) {
    return {
      data: null,
      error: { message: "Only an admin can change payment details." },
    };
  }

  const payload = {
    id: PAYMENT_SETTINGS_ID,
    zelle: settings.zelle.trim(),
    cashapp: settings.cashapp.trim(),
    updated_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from("payment_settings")
      .upsert(payload, { onConflict: "id" })
      .select("zelle, cashapp")
      .maybeSingle();

    if (error) {
      return {
        data: null,
        error: {
          message: error.message || "Could not save payment details.",
        },
      };
    }
    if (!data) {
      return {
        data: null,
        error: {
          message:
            "Payment details were not saved. Confirm this account is an admin and try again.",
        },
      };
    }
    return {
      data: normalizePaymentSettings(
        data as { zelle?: string | null; cashapp?: string | null },
      ),
      error: null,
    };
  } catch (caught: unknown) {
    const message =
      caught instanceof Error
        ? caught.message
        : "Could not save payment details.";
    return { data: null, error: { message } };
  }
}
