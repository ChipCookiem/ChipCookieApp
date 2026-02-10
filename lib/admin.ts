export const adminEmails = ["chipcookieapp@gmail.com"];

export function isAdminEmail(email?: string | null) {
  if (!email) {
    return false;
  }

  const normalized = email.trim().toLowerCase();
  return adminEmails.includes(normalized);
}
