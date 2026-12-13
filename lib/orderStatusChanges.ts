import { Order } from "@/src/app/\(tabs\)/previous/index";
import { OrderRow } from "@/src/app/admin/tabs/orders";

//determine color based on order status
export function determinStatusColor(order: OrderRow | Order): string {
    switch ((order.status ?? "").toLowerCase()) {
      case "cancelled":
      case "canceled":
      case "rejected":
        return "red";
      case "approved":
        return "blue";
      case "making":
        return "#C47A1A";
      case "completed":
        return "green";
    }
    return "#6B3F1D";
  }
