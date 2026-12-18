import { NextResponse } from "next/server";
import {
  formatNaira,
  FREE_ITEM_PAID_MEAL_MESSAGE,
  getActiveVariations,
  getDefaultVariation,
} from "@/data/restaurant";
import { getBrevoConfig, sendOrderEmails } from "@/lib/brevo";
import {
  appendAdminNotification,
  createOrderTrackingToken,
  readStore,
  writeStore,
  type StoredOrder,
  type StoredOrderItem,
} from "@/lib/store";
import { validateCheckoutInput } from "@/lib/validation";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const validation = validateCheckoutInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the highlighted checkout fields.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const store = readStore();
  const resolvedItems: StoredOrderItem[] = [];

  for (const requested of validation.data.items) {
    const item = store.menu.find((m) => m.id === requested.itemId);
    if (!item || item.archived || !item.available) {
      return NextResponse.json(
        {
          ok: false,
          message: `"${item?.name ?? requested.itemId}" is currently Out of Stock. Please remove unavailable items before checking out.`,
        },
        { status: 400 }
      );
    }

    const variations = getActiveVariations(item);
    let unitPriceNaira = item.priceNaira;
    let variationId: string | undefined;
    let variationName: string | undefined;

    if (variations.length > 0) {
      const selectedVar = requested.variationId
        ? variations.find((v) => v.id === requested.variationId)
        : getDefaultVariation(item);

      if (!selectedVar) {
        return NextResponse.json(
          {
            ok: false,
            message: `Please select a valid portion/size for "${item.name}".`,
          },
          { status: 400 }
        );
      }

      if (!selectedVar.available) {
        return NextResponse.json(
          {
            ok: false,
            message: `"${item.name} (${selectedVar.name})" is currently Out of Stock. Choose another size or remove it from your cart.`,
          },
          { status: 400 }
        );
      }

      unitPriceNaira = selectedVar.priceNaira;
      variationId = selectedVar.id;
      variationName = selectedVar.name;
    }

    resolvedItems.push({
      itemId: item.id,
      name: item.name,
      ...(variationId ? { variationId, variationName } : {}),
      unitPriceNaira,
      quantity: requested.quantity,
      lineTotalNaira: unitPriceNaira * requested.quantity,
    });
  }

  if (!resolvedItems.some((item) => item.unitPriceNaira > 0)) {
    return NextResponse.json(
      {
        ok: false,
        message: FREE_ITEM_PAID_MEAL_MESSAGE,
      },
      { status: 400 }
    );
  }

  const subtotalNaira = resolvedItems.reduce(
    (sum, entry) => sum + entry.lineTotalNaira,
    0
  );
  const takeawayQuantity = store.settings.takeawayFeeEnabled
    ? typeof validation.data.takeawayQuantity === "number"
      ? validation.data.takeawayQuantity
      : 1
    : 0;
  const takeawayFeeNaira = store.settings.takeawayFeeEnabled
    ? store.settings.takeawayFeeNaira * takeawayQuantity
    : 0;
  const deliveryFeeNaira =
    validation.data.fulfillmentType === "delivery"
      ? store.settings.deliveryFeeNaira
      : 0;
  const totalNaira =
    subtotalNaira + takeawayFeeNaira + (deliveryFeeNaira ?? 0);

  const now = new Date().toISOString();
  const reference = `ORD-${Date.now().toString(36).toUpperCase()}`;
  const trackingToken = createOrderTrackingToken();

  const order: StoredOrder = {
    id: crypto.randomUUID(),
    reference,
    trackingToken,
    createdAt: now,
    updatedAt: now,
    customerName: validation.data.customerName,
    customerPhone: validation.data.customerPhone,
    customerEmail: validation.data.customerEmail,
    fulfillmentType: validation.data.fulfillmentType,
    deliveryAddress: validation.data.deliveryAddress,
    notes: validation.data.notes,
    items: resolvedItems,
    subtotalNaira,
    takeawayQuantity,
    takeawayFeeNaira,
    deliveryFeeNaira,
    totalNaira,
    paymentStatus: "UNPAID",
    paymentReference: null,
    orderStatus: "PENDING_CONFIRMATION",
    statusHistory: [
      {
        status: "PENDING_CONFIRMATION",
        timestamp: now,
        actor: "Customer",
        note: `Order placed via checkout (${validation.data.fulfillmentType}). Payment status: UNPAID.`,
      },
    ],
  };

  store.orders.unshift(order);
  appendAdminNotification(store, {
    kind: "NEW_ORDER",
    targetId: order.id,
    reference: order.reference,
    title: `New ${order.fulfillmentType.toUpperCase()} Order · ${order.reference}`,
    summary: `${order.customerName} (${resolvedItems.length} item${resolvedItems.length === 1 ? "" : "s"} · ${formatNaira(order.totalNaira)})`,
    createdAt: now,
  });

  if (store.analytics) {
    store.analytics.orderSubmissions += 1;
    store.analytics.lastUpdatedAt = now;
  }
  writeStore(store);

  const brevo = getBrevoConfig();
  let emailSent = false;
  if (brevo.isConfigured) {
    try {
      await sendOrderEmails(order);
      emailSent = true;
    } catch (error) {
      console.error("Failed to send Brevo order notification:", error);
    }
  }

  return NextResponse.json({
    ok: true,
    order,
    trackingUrl: `/track-order/${encodeURIComponent(order.reference)}?token=${encodeURIComponent(trackingToken)}`,
    emailSent,
    paymentConfigured: false,
    message: emailSent
      ? "Order request saved and notification sent. Payment remains UNPAID until online payment or in-person payment is completed."
      : "Order request saved (Status: Pending Confirmation, Payment: UNPAID). Use your live tracking link below to follow updates.",
  });
}
