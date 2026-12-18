export interface ReservationInput {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  message: string;
}

export interface EnquiryInput {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface CheckoutOrderItemInput {
  itemId: string;
  variationId?: string;
  quantity: number;
}

export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  fulfillmentType: "pickup" | "delivery";
  deliveryAddress: string;
  notes: string;
  takeawayQuantity?: number;
  items: CheckoutOrderItemInput[];
}

export type ValidationErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,22}$/;

function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function validateReservationInput(raw: Record<string, unknown>): {
  valid: boolean;
  data: ReservationInput;
  errors: ValidationErrors<keyof ReservationInput>;
} {
  const data: ReservationInput = {
    name: cleanText(raw.name),
    email: cleanText(raw.email),
    phone: cleanText(raw.phone),
    date: cleanText(raw.date),
    time: cleanText(raw.time),
    guests: cleanText(raw.guests),
    message: cleanText(raw.message),
  };

  const errors: ValidationErrors<keyof ReservationInput> = {};

  if (data.name.length < 2 || data.name.length > 100) {
    errors.name = "Please enter your full name (2–100 characters).";
  }

  if (!EMAIL_REGEX.test(data.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!PHONE_REGEX.test(data.phone)) {
    errors.phone = "Please enter a valid phone number (e.g. 0803 000 0000).";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.date = "Please choose a preferred date.";
  } else if (data.date < getLocalTodayIso()) {
    errors.date = "Preferred date cannot be in the past.";
  }

  if (!data.time) {
    errors.time = "Please select a preferred time.";
  }

  const guestCount = Number(data.guests);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
    errors.guests = "Number of guests must be between 1 and 20.";
  }

  if (data.message.length > 1000) {
    errors.message = "Additional message must be under 1,000 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    data,
    errors,
  };
}

export function validateEnquiryInput(raw: Record<string, unknown>): {
  valid: boolean;
  data: EnquiryInput;
  errors: ValidationErrors<keyof EnquiryInput>;
} {
  const data: EnquiryInput = {
    name: cleanText(raw.name),
    email: cleanText(raw.email),
    phone: cleanText(raw.phone),
    message: cleanText(raw.message),
  };

  const errors: ValidationErrors<keyof EnquiryInput> = {};

  if (data.name.length < 2 || data.name.length > 100) {
    errors.name = "Please enter your name (2–100 characters).";
  }

  if (!EMAIL_REGEX.test(data.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (data.phone && !PHONE_REGEX.test(data.phone)) {
    errors.phone = "Please enter a valid phone number or leave it blank.";
  }

  if (data.message.length < 10 || data.message.length > 2000) {
    errors.message = "Please enter a message between 10 and 2,000 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    data,
    errors,
  };
}

export function validateCheckoutInput(raw: Record<string, unknown>): {
  valid: boolean;
  data: CheckoutInput;
  errors: ValidationErrors<keyof CheckoutInput>;
} {
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items: CheckoutOrderItemInput[] = rawItems
    .filter(
      (entry): entry is Record<string, unknown> =>
        Boolean(entry && typeof entry === "object")
    )
    .map((entry) => {
      const variationId = cleanText(entry.variationId);
      return {
        itemId: cleanText(entry.itemId),
        ...(variationId ? { variationId } : {}),
        quantity: Number(entry.quantity),
      };
    })
    .filter(
      (entry) =>
        entry.itemId.length > 0 &&
        Number.isInteger(entry.quantity) &&
        entry.quantity >= 1 &&
        entry.quantity <= 50
    );

  const fulfillmentType =
    raw.fulfillmentType === "delivery" ? "delivery" : "pickup";

  const rawTakeawayQty = Number(raw.takeawayQuantity);
  const takeawayQuantity =
    raw.takeawayQuantity !== undefined &&
    Number.isInteger(rawTakeawayQty) &&
    rawTakeawayQty >= 0 &&
    rawTakeawayQty <= 50
      ? rawTakeawayQty
      : undefined;

  const data: CheckoutInput = {
    customerName: cleanText(raw.customerName),
    customerPhone: cleanText(raw.customerPhone),
    customerEmail: cleanText(raw.customerEmail),
    fulfillmentType,
    deliveryAddress: cleanText(raw.deliveryAddress),
    notes: cleanText(raw.notes),
    ...(takeawayQuantity !== undefined ? { takeawayQuantity } : {}),
    items,
  };

  const errors: ValidationErrors<keyof CheckoutInput> = {};

  if (data.customerName.length < 2 || data.customerName.length > 100) {
    errors.customerName = "Please enter your full name (2–100 characters).";
  }

  if (!PHONE_REGEX.test(data.customerPhone)) {
    errors.customerPhone = "Please enter a valid phone number.";
  }

  if (data.customerEmail && !EMAIL_REGEX.test(data.customerEmail)) {
    errors.customerEmail = "Please enter a valid email address or leave blank.";
  }

  if (data.fulfillmentType === "delivery" && data.deliveryAddress.length < 5) {
    errors.deliveryAddress =
      "Please enter a delivery address in Osogbo (at least 5 characters).";
  }

  if (data.items.length === 0) {
    errors.items = "Your cart is empty. Add at least one meal before checking out.";
  }

  if (data.notes.length > 1000) {
    errors.notes = "Order notes must be under 1,000 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    data,
    errors,
  };
}
