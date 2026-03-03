export const adminEmails = ["chipcookieapp@gmail.com"]; //first item in array must be the chipcookieapp@gmail.com or any other contactable admin email

export function isAdminEmail(email?: string | null) {
  if (!email) {
    return false;
  }

  const normalized = email.trim().toLowerCase();
  return adminEmails.includes(normalized);
}
