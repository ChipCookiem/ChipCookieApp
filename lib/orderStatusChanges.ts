type OrderLike = { status?: string | null };

// determine color based on order status
export function determinStatusColor(order: OrderLike): string {
  switch (order.status) {
    case "cancelled":
    case "rejected":
      return "red";
    case "approved":
      return "gold";
    case "completed":
      return "green";
    default:
      return "";
  }
}