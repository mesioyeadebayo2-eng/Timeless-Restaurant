export type OrderStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "COLLECTED"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";
export type FulfillmentType = "pickup" | "delivery";

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface PublicOrderItemView {
  itemId: string;
  name: string;
  variationId?: string;
  variationName?: string;
  unitPriceNaira: number;
  quantity: number;
  lineTotalNaira: number;
}

export interface PublicOrderTrackingView {
  reference: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  notes: string;
  items: PublicOrderItemView[];
  subtotalNaira: number;
  takeawayQuantity?: number;
  takeawayFeeNaira: number;
  deliveryFeeNaira: number | null;
  totalNaira: number;
  paymentStatus: PaymentStatus;
  paymentReference: string | null;
  orderStatus: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  estimatedTimeNote?: string;
  rejectionReason?: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_CONFIRMATION: "Order Placed (Awaiting Confirmation)",
  CONFIRMED: "Order Accepted",
  PREPARING: "Preparing",
  READY: "Ready for Pickup / Dispatch",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  COLLECTED: "Collected",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Unpaid (Payment Not Yet Completed)",
  PENDING: "Payment Pending Verification",
  PAID: "Payment Confirmed",
  FAILED: "Payment Failed",
};

export function getCustomerStatusLabel(
  status: OrderStatus,
  fulfillmentType: FulfillmentType
): string {
  if (status === "READY") {
    return fulfillmentType === "pickup" ? "Ready for Pickup" : "Ready for Dispatch";
  }
  return ORDER_STATUS_LABELS[status];
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return status === "COMPLETED" || status === "CANCELLED" || status === "REJECTED";
}

export function isValidStatusForFulfillment(
  status: OrderStatus,
  fulfillmentType: FulfillmentType
): boolean {
  if (fulfillmentType === "pickup") {
    return status !== "OUT_FOR_DELIVERY" && status !== "DELIVERED";
  }
  return status !== "COLLECTED";
}

export function getAllowedAdminStatuses(fulfillmentType: FulfillmentType): OrderStatus[] {
  if (fulfillmentType === "pickup") {
    return [
      "PENDING_CONFIRMATION",
      "CONFIRMED",
      "PREPARING",
      "READY",
      "COLLECTED",
      "COMPLETED",
      "REJECTED",
      "CANCELLED",
    ];
  }
  return [
    "PENDING_CONFIRMATION",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "COMPLETED",
    "REJECTED",
    "CANCELLED",
  ];
}

export interface TimelineStep {
  status: OrderStatus;
  label: string;
  description: string;
}

export function getLifecycleSteps(fulfillmentType: FulfillmentType): TimelineStep[] {
  if (fulfillmentType === "pickup") {
    return [
      {
        status: "PENDING_CONFIRMATION",
        label: "Order placed",
        description: "Your order request has been recorded.",
      },
      {
        status: "CONFIRMED",
        label: "Order accepted",
        description: "TIMELESS RESTAURANT staff confirmed your order.",
      },
      {
        status: "PREPARING",
        label: "Preparing",
        description: "Our kitchen is preparing your meal.",
      },
      {
        status: "READY",
        label: "Ready for pickup",
        description: "Your order is packed and ready at Monyashau Community.",
      },
      {
        status: "COLLECTED",
        label: "Collected",
        description: "Order handed over at pickup counter.",
      },
      {
        status: "COMPLETED",
        label: "Completed",
        description: "Thank you for dining with TIMELESS RESTAURANT.",
      },
    ];
  }

  return [
    {
      status: "PENDING_CONFIRMATION",
      label: "Order placed",
      description: "Your delivery order request has been recorded.",
    },
    {
      status: "CONFIRMED",
      label: "Order accepted",
      description: "TIMELESS RESTAURANT staff confirmed your order.",
    },
    {
      status: "PREPARING",
      label: "Preparing",
      description: "Our kitchen is preparing your meal.",
    },
    {
      status: "READY",
      label: "Ready for dispatch",
      description: "Order is packed and awaiting dispatch in Osogbo.",
    },
    {
      status: "OUT_FOR_DELIVERY",
      label: "Out for delivery",
      description: "Rider has departed for your Osogbo delivery address.",
    },
    {
      status: "DELIVERED",
      label: "Delivered",
      description: "Order arrived at your delivery address.",
    },
    {
      status: "COMPLETED",
      label: "Completed",
      description: "Delivery finalized. Thank you for ordering with us.",
    },
  ];
}

export function normalizePhoneForMatch(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length >= 13) {
    return digits.slice(-10);
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return digits.slice(1);
  }
  return digits;
}
