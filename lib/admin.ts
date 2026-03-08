const rawAdmins = (process.env.EXPO_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

const fallbackAdmins = ["chipcookieapp@gmail.com"];

export const adminEmails = Array.from(
  new Set([...rawAdmins, ...fallbackAdmins].map((email) => email.toLowerCase())),
);

export function isAdminEmail(email?: string | null) {
  const normalized = (email ?? "").trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return adminEmails.includes(normalized);
}
