export function generateOrderID(): string {
  const now = new Date();

  const yyyy = now.getFullYear().toString();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");

  const random = Math.random().toString(36).substring(2, 6).toUpperCase();

  return `CC-${yyyy}${mm}${dd}-${random}`;
}
