export const MIN_COOKIES = 4;
export const MAX_COOKIES = 100;
export const LARGE_ORDER_COOKIE_THRESHOLD = 24;
export const STANDARD_LEAD_MINUTES = 60;
export const LARGE_ORDER_LEAD_HOURS = 48;

export const PAYMENT_ZELLE = "3135028554";
export const PAYMENT_CASHAPP = "$chipcookiem";
export const INSTAGRAM_HANDLE = "@chipcookiem";

export function leadMinutesForCookieCount(cookieCount: number) {
  return cookieCount > LARGE_ORDER_COOKIE_THRESHOLD
    ? LARGE_ORDER_LEAD_HOURS * 60
    : STANDARD_LEAD_MINUTES;
}

export function generateOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CC-${stamp}${rand}`;
}

export function formatOrderStatus(status?: string | null) {
  switch ((status ?? "pending").toLowerCase()) {
    case "approved":
      return "Accepted";
    case "making":
      return "Making";
    case "completed":
      return "Ready for pickup";
    case "cancelled":
    case "canceled":
      return "Canceled";
    case "rejected":
      return "Canceled";
    case "pending":
      return "Received";
    default:
      return status ?? "Received";
  }
}
