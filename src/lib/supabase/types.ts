import type { FulfillmentType, OrderStatus, PaymentStatus } from "@/lib/orderLifecycle";

export interface SupabaseMenuCategoryRow {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  roman: string;
  description: string | null;
  image: string | null;
  sort_order: number;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface SupabaseMenuVariationRow {
  id: string;
  menu_item_id: string;
  name: string;
  price_naira: number;
  available: boolean;
  is_default: boolean;
  sort_order: number;
}

export interface SupabaseOrderRow {
  id: string;
  reference: string;
  tracking_token: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  fulfillment_type: FulfillmentType;
  delivery_address: string;
  notes: string;
  subtotal_naira: number;
  takeaway_quantity: number;
  takeaway_fee_naira: number;
  delivery_fee_naira: number | null;
  total_naira: number;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  order_status: OrderStatus;
  estimated_time_note: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupabaseOrderItemRow {
  id: string;
  order_id: string;
  item_id: string;
  name: string;
  variation_id: string | null;
  variation_name: string | null;
  unit_price_naira: number;
  quantity: number;
  line_total_naira: number;
}

export interface SupabaseOrderStatusHistoryRow {
  id: string;
  order_id: string;
  status: OrderStatus;
  actor: string;
  note: string | null;
  created_at: string;
}

export interface SupabaseReservationRow {
  id: string;
  reference_id: string;
  name: string;
  email: string;
  phone: string;
  preferred_date: string;
  preferred_time: string;
  guests: string;
  message: string;
  status: "PENDING" | "CONFIRMED" | "DECLINED" | "CANCELLED" | "COMPLETED";
  email_sent: boolean;
  decision_reason: string | null;
  decision_email_sent: boolean | null;
  decision_updated_at: string | null;
  created_at: string;
}

export interface SupabaseAdminNotificationRow {
  id: string;
  kind: "NEW_ORDER" | "NEW_RESERVATION";
  target_id: string;
  reference: string;
  title: string;
  summary: string;
  read_at: string | null;
  created_at: string;
}
