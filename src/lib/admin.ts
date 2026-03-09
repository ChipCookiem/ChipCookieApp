// src/lib/admin.ts

// Option 1 (recommended): put admin emails in .env like:
// EXPO_PUBLIC_ADMIN_EMAILS=maryam@gmail.com,faayz@gmail.com
const RAW = (process.env.EXPO_PUBLIC_ADMIN_EMAILS ?? "").trim();

const ADMIN_EMAILS = new Set(
  RAW.split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
);

// Fallback: hardcode if env is empty (so it still works)
const FALLBACK_ADMINS = new Set<string>([
  // "maryam@example.com",
]);

/** Array of admin emails (for index routing and display). */
export const adminEmails: string[] =
  ADMIN_EMAILS.size > 0 ? Array.from(ADMIN_EMAILS) : Array.from(FALLBACK_ADMINS);

export function isAdminEmail(email: string) {
  const e = (email ?? "").trim().toLowerCase();
  if (!e) return false;

  if (ADMIN_EMAILS.size > 0) return ADMIN_EMAILS.has(e);
  return FALLBACK_ADMINS.has(e);
}
export { adminEmails, isAdminEmail } from "../../lib/admin";
