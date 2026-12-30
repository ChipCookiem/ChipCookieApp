/** Treat missing/null as available so existing rows stay orderable. */
export function isSoldOut(value: boolean | null | undefined): boolean {
  return value === true;
}

export function isSoldOutColumnMissingError(
  error: { code?: string; message?: string } | null,
): boolean {
  if (!error?.message) return false;
  const message = error.message.toLowerCase();
  return message.includes("is_sold_out");
}

export const SOLD_OUT_DB_SETUP_MESSAGE =
  "The menu_items table needs an is_sold_out column. In the Supabase Dashboard, open SQL Editor and run the script: data/add_menu_item_sold_out.sql. Then try again.";

export function soldOutCheckoutMessage(names: string[]): string {
  if (names.length === 1) {
    return `${names[0]} is sold out. Remove it from your cart before placing this order.`;
  }
  return `${names.join(", ")} are sold out. Remove them from your cart before placing this order.`;
}
