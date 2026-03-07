import { Order } from "@/src/app/(tabs)/previous";
import { OrderRow } from "@/src/app/admin/tabs/orders";

//determine color based on order status
export function determinStatusColor(order: OrderRow | Order): string {
    switch (order.status) {
      case "cancelled": return "red"
      case "rejected": return "red"
      case "approved": return "gold"
      case "completed": return "green"
    }
    return ""
  }