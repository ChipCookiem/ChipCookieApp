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
  return String(1000 + Math.floor(Math.random() * 9000));
}

export function isCanceledStatus(status?: string | null) {
  const normalized = (status ?? "").toLowerCase();
  return (
    normalized === "cancelled" ||
    normalized === "canceled" ||
    normalized === "rejected"
  );
}

export function isCompletedStatus(status?: string | null) {
  return (status ?? "").toLowerCase() === "completed";
}

/** Active admin queue: canceled and finished orders are not shown. */
export function showOnAdminOrders(status?: string | null) {
  return !isCanceledStatus(status) && !isCompletedStatus(status);
}

const CANCELED_VISIBLE_MS = 30 * 24 * 60 * 60 * 1000;

/** Client history drops a canceled order one month after it was placed. */
export function showOnClientOrders(
  status?: string | null,
  createdAt?: string | null,
) {
  if (!isCanceledStatus(status)) return true;
  const created = createdAt ? new Date(createdAt).getTime() : Date.now();
  if (Number.isNaN(created)) return true;
  return Date.now() - created < CANCELED_VISIBLE_MS;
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
