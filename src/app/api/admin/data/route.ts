import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import {
  getRomanNumeral,
  type MenuCategory,
  type MenuItem,
  type MenuVariation,
} from "@/data/restaurant";
import { isAdminConfigured, isAuthenticatedAdmin } from "@/lib/adminAuth";
import { getBrevoConfig, sendReservationDecisionEmail } from "@/lib/brevo";
import {
  getCustomerStatusLabel,
  isValidStatusForFulfillment,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/orderLifecycle";
import {
  readStore,
  writeStore,
  type ReservationStatus,
} from "@/lib/store";

function sanitizeSlug(raw: string, fallback = "item"): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || fallback
  );
}

function sanitizeVariations(raw: unknown): MenuVariation[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned: MenuVariation[] = [];
  const usedIds = new Set<string>();

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const rec = entry as Record<string, unknown>;
    const name = typeof rec.name === "string" ? rec.name.trim().slice(0, 60) : "";
    if (!name) continue;
    const priceRaw = Number(rec.priceNaira);
    const priceNaira = Number.isFinite(priceRaw) && priceRaw >= 0 ? Math.round(priceRaw) : 0;
    const baseId =
      typeof rec.id === "string" && rec.id.trim()
        ? sanitizeSlug(rec.id, "size")
        : sanitizeSlug(name, "size");
    let uniqueId = baseId;
    let c = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${baseId}-${c++}`;
    }
    usedIds.add(uniqueId);

    cleaned.push({
      id: uniqueId,
      name,
      priceNaira,
      available: typeof rec.available === "boolean" ? rec.available : true,
      isDefault: Boolean(rec.isDefault),
    });
  }

  if (cleaned.length === 0) return undefined;
  if (!cleaned.some((v) => v.isDefault)) {
    cleaned[0].isDefault = true;
  }
  return cleaned;
}

export async function GET() {
  await connection();
  const configured = isAdminConfigured();
  const authenticated = await isAuthenticatedAdmin();

  if (!configured) {
    return NextResponse.json(
      { ok: false, configured: false, authenticated: false, message: "ADMIN_PASSWORD is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  if (!authenticated) {
    return NextResponse.json(
      { ok: false, configured: true, authenticated: false, message: "Unauthorized." },
      { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const store = readStore();
  return NextResponse.json(
    {
      ok: true,
      configured: true,
      authenticated: true,
      pushConfigured: Boolean(
        process.env.VAPID_PUBLIC_KEY?.trim() && process.env.VAPID_PRIVATE_KEY?.trim()
      ),
      ...store,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function PATCH(request: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  let body: {
    action?: string;
    orderId?: string;
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    estimatedTimeNote?: string;
    rejectionReason?: string;
    statusNote?: string;
    staffActor?: string;
    reservationId?: string;
    reservationStatus?: ReservationStatus;
    decisionReason?: string;
    itemId?: string;
    name?: string;
    shortName?: string;
    categoryId?: string;
    direction?: "up" | "down";
    description?: string;
    priceNaira?: number;
    available?: boolean;
    archived?: boolean;
    image?: string | null;
    variations?: MenuVariation[];
    notificationId?: string;
    markAll?: boolean;
    endpoint?: string;
    deviceLabel?: string;
    takeawayFeeEnabled?: boolean;
    takeawayFeeNaira?: number;
    deliveryFeeNaira?: number | null;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const store = readStore();
  const actor =
    typeof body.staffActor === "string" && body.staffActor.trim()
      ? body.staffActor.trim().slice(0, 60)
      : "Owner / Staff";

  // 1. ORDER UPDATES
  if (body.action === "updateOrder" && body.orderId) {
    const order = store.orders.find((o) => o.id === body.orderId);
    if (!order) {
      return NextResponse.json({ ok: false, message: "Order not found." }, { status: 404 });
    }

    const now = new Date().toISOString();
    const history = Array.isArray(order.statusHistory) ? [...order.statusHistory] : [];
    const changes: string[] = [];

    if (body.orderStatus) {
      if (!isValidStatusForFulfillment(body.orderStatus, order.fulfillmentType)) {
        return NextResponse.json(
          {
            ok: false,
            message: `Status "${body.orderStatus}" does not apply to ${order.fulfillmentType} orders.`,
          },
          { status: 400 }
        );
      }
      if (body.orderStatus === "REJECTED") {
        const cleanRejection =
          typeof body.rejectionReason === "string"
            ? body.rejectionReason.trim().slice(0, 300)
            : "";
        if (!cleanRejection) {
          return NextResponse.json(
            {
              ok: false,
              message: "Please include a short reason before marking an order as rejected.",
            },
            { status: 400 }
          );
        }
        order.rejectionReason = cleanRejection;
      } else if (body.orderStatus !== "CANCELLED") {
        delete order.rejectionReason;
      }

      if (order.orderStatus !== body.orderStatus) {
        order.orderStatus = body.orderStatus;
        changes.push(
          `Order moved to ${getCustomerStatusLabel(body.orderStatus, order.fulfillmentType)}`
        );
      }

      if (
        (body.orderStatus === "CONFIRMED" || body.orderStatus === "PREPARING") &&
        body.estimatedTimeNote === undefined &&
        !order.estimatedTimeNote
      ) {
        order.estimatedTimeNote = "Estimated 25–35 mins";
        changes.push("Estimated time set: Estimated 25–35 mins");
      }
    }

    if (body.paymentStatus && order.paymentStatus !== body.paymentStatus) {
      order.paymentStatus = body.paymentStatus;
      changes.push(`Payment status set to ${body.paymentStatus}`);
    }

    if (body.estimatedTimeNote !== undefined) {
      const cleanEta =
        typeof body.estimatedTimeNote === "string"
          ? body.estimatedTimeNote.trim().slice(0, 120)
          : "";
      if (cleanEta) {
        order.estimatedTimeNote = cleanEta;
      } else {
        delete order.estimatedTimeNote;
      }
      changes.push(cleanEta ? `Estimated time updated: ${cleanEta}` : "Estimated time cleared");
    }

    const extraNote =
      typeof body.statusNote === "string" && body.statusNote.trim()
        ? body.statusNote.trim().slice(0, 200)
        : undefined;

    if (changes.length > 0 || extraNote) {
      history.push({
        status: order.orderStatus,
        timestamp: now,
        actor,
        note: [
          changes.join(" · "),
          order.rejectionReason ? `Reason: ${order.rejectionReason}` : "",
          extraNote ?? "",
        ]
          .filter(Boolean)
          .join(" — "),
      });
      order.statusHistory = history;
      order.updatedAt = now;
    }

    writeStore(store);
    return NextResponse.json({
      ok: true,
      order,
      message: `Order ${order.reference} updated (${getCustomerStatusLabel(order.orderStatus, order.fulfillmentType)}).`,
    });
  }

  // 2. RESERVATION UPDATES
  if (body.action === "updateReservation" && body.reservationId) {
    const reservation = store.reservations.find((r) => r.id === body.reservationId);
    if (!reservation) {
      return NextResponse.json({ ok: false, message: "Reservation not found." }, { status: 404 });
    }
    const nextStatus = body.reservationStatus;
    if (
      nextStatus !== "PENDING" &&
      nextStatus !== "CONFIRMED" &&
      nextStatus !== "DECLINED" &&
      nextStatus !== "CANCELLED" &&
      nextStatus !== "COMPLETED"
    ) {
      return NextResponse.json(
        { ok: false, message: "Invalid reservation status." },
        { status: 400 }
      );
    }

    const cleanReason =
      typeof body.decisionReason === "string" ? body.decisionReason.trim().slice(0, 500) : "";

    if (nextStatus === "DECLINED" && !cleanReason) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please provide a reason explaining why the reservation was declined.",
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    reservation.status = nextStatus;
    reservation.updatedAt = now;
    const history = Array.isArray(reservation.statusHistory)
      ? [...reservation.statusHistory]
      : [];
    history.push({
      status: nextStatus,
      timestamp: now,
      actor,
      note: cleanReason || `Status updated to ${nextStatus}`,
    });
    reservation.statusHistory = history;

    if (nextStatus === "PENDING") {
      delete reservation.decisionReason;
      delete reservation.decisionEmailSent;
      delete reservation.decisionUpdatedAt;
      writeStore(store);
      return NextResponse.json({
        ok: true,
        reservation,
        emailSent: false,
        message: `Reservation ${reservation.referenceId} reset to PENDING.`,
      });
    }

    reservation.decisionReason = cleanReason || undefined;
    reservation.decisionUpdatedAt = now;

    if (nextStatus === "CONFIRMED" || nextStatus === "DECLINED") {
      const brevo = getBrevoConfig();
      let decisionEmailSent = false;
      let feedbackMessage = "";

      if (!brevo.isConfigured) {
        feedbackMessage = `Reservation ${reservation.referenceId} marked ${nextStatus}. Brevo is not configured yet, so no automated email was sent to the guest.`;
      } else {
        try {
          await sendReservationDecisionEmail(reservation);
          decisionEmailSent = true;
          feedbackMessage = `Reservation ${reservation.referenceId} marked ${nextStatus} and notification email sent to ${reservation.email}.`;
        } catch (error) {
          console.error("Failed to send reservation decision email:", error);
          feedbackMessage = `Reservation ${reservation.referenceId} marked ${nextStatus}, but Brevo could not deliver the email right now.`;
        }
      }

      reservation.decisionEmailSent = decisionEmailSent;
      writeStore(store);
      return NextResponse.json({
        ok: true,
        reservation,
        emailSent: decisionEmailSent,
        message: feedbackMessage,
      });
    }

    writeStore(store);
    return NextResponse.json({
      ok: true,
      reservation,
      emailSent: false,
      message: `Reservation ${reservation.referenceId} marked ${nextStatus}.`,
    });
  }

  // 3. CATEGORY CRUD & REORDERING
  if (body.action === "addCategory") {
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, message: "Category name must be at least 2 characters." },
        { status: 400 }
      );
    }
    const baseSlug = sanitizeSlug(name, "category");
    let uniqueId = baseSlug;
    let c = 2;
    while (store.categories.some((cat) => cat.id === uniqueId)) {
      uniqueId = `${baseSlug}-${c++}`;
    }

    const shortName =
      typeof body.shortName === "string" && body.shortName.trim()
        ? body.shortName.trim().slice(0, 40)
        : name;
    const description =
      typeof body.description === "string" && body.description.trim()
        ? body.description.trim().slice(0, 260)
        : undefined;
    const image =
      typeof body.image === "string" && body.image.trim() ? body.image.trim() : null;

    const newCat: MenuCategory = {
      id: uniqueId,
      slug: uniqueId,
      name,
      shortName,
      roman: getRomanNumeral(store.categories.length),
      ...(description ? { description } : {}),
      ...(image ? { image } : {}),
      sortOrder: store.categories.length,
      archived: false,
    };

    store.categories.push(newCat);
    store.deletedCategoryIds = (store.deletedCategoryIds ?? []).filter(
      (id) => id !== uniqueId
    );
    writeStore(store);
    return NextResponse.json({
      ok: true,
      category: newCat,
      message: `Created category "${newCat.name}". It will appear on the public menu once it has published dishes.`,
    });
  }

  if (body.action === "updateCategory" && body.categoryId) {
    const cat = store.categories.find((c) => c.id === body.categoryId);
    if (!cat) {
      return NextResponse.json({ ok: false, message: "Category not found." }, { status: 404 });
    }
    if (typeof body.name === "string" && body.name.trim().length >= 2) {
      cat.name = body.name.trim().slice(0, 80);
      if (typeof body.shortName !== "string") {
        cat.shortName = cat.name;
      }
    }
    if (typeof body.shortName === "string" && body.shortName.trim()) {
      cat.shortName = body.shortName.trim().slice(0, 40);
    }
    if (body.description !== undefined) {
      const desc = typeof body.description === "string" ? body.description.trim().slice(0, 260) : "";
      if (desc) cat.description = desc;
      else delete cat.description;
    }
    if (body.image !== undefined) {
      cat.image = body.image && body.image.trim() ? body.image.trim() : null;
    }
    if (typeof body.archived === "boolean") {
      cat.archived = body.archived;
    }
    writeStore(store);
    return NextResponse.json({
      ok: true,
      category: cat,
      message: `Category "${cat.name}" updated.`,
    });
  }

  if (body.action === "reorderCategory" && body.categoryId) {
    const idx = store.categories.findIndex((c) => c.id === body.categoryId);
    if (idx < 0) {
      return NextResponse.json({ ok: false, message: "Category not found." }, { status: 404 });
    }
    const targetIdx = body.direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx >= 0 && targetIdx < store.categories.length) {
      const [moved] = store.categories.splice(idx, 1);
      store.categories.splice(targetIdx, 0, moved);
      store.categories = store.categories.map((cat, index) => ({
        ...cat,
        sortOrder: index,
        roman: getRomanNumeral(index),
      }));
      writeStore(store);
    }
    return NextResponse.json({ ok: true, categories: store.categories });
  }

  if (body.action === "deleteCategory" && body.categoryId) {
    const hasDishes = store.menu.some((m) => m.categoryId === body.categoryId);
    if (hasDishes) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Move or delete dishes inside this category first, or archive the category instead.",
        },
        { status: 400 }
      );
    }
    const before = store.categories.length;
    store.categories = store.categories
      .filter((c) => c.id !== body.categoryId)
      .map((c, idx) => ({ ...c, sortOrder: idx, roman: getRomanNumeral(idx) }));
    if (store.categories.length === before) {
      return NextResponse.json({ ok: false, message: "Category not found." }, { status: 404 });
    }
    const deletedCats = new Set(store.deletedCategoryIds ?? []);
    deletedCats.add(body.categoryId);
    store.deletedCategoryIds = Array.from(deletedCats);
    writeStore(store);
    return NextResponse.json({ ok: true, deletedCategoryId: body.categoryId });
  }

  // 4. MENU ITEM CRUD (WITH VARIATIONS, ARCHIVE & AVAILABILITY)
  if (body.action === "updateMenuItem" && body.itemId) {
    const item = store.menu.find((m) => m.id === body.itemId);
    if (!item) {
      return NextResponse.json({ ok: false, message: "Menu item not found." }, { status: 404 });
    }
    if (typeof body.name === "string" && body.name.trim().length >= 2) {
      item.name = body.name.trim().slice(0, 100);
    }
    if (
      typeof body.categoryId === "string" &&
      store.categories.some((c) => c.id === body.categoryId)
    ) {
      item.categoryId = body.categoryId;
    }
    if (body.description !== undefined) {
      const desc = typeof body.description === "string" ? body.description.trim().slice(0, 260) : "";
      if (desc) item.description = desc;
      else delete item.description;
    }
    if (typeof body.priceNaira === "number" && body.priceNaira >= 0) {
      item.priceNaira = Math.round(body.priceNaira);
    }
    if (typeof body.available === "boolean") {
      item.available = body.available;
    }
    if (typeof body.archived === "boolean") {
      item.archived = body.archived;
    }
    if (body.image !== undefined) {
      item.image = body.image && body.image.trim() ? body.image.trim() : null;
    }
    if (body.variations !== undefined) {
      const sanitized = sanitizeVariations(body.variations);
      if (sanitized && sanitized.length > 0) {
        item.variations = sanitized;
      } else {
        delete item.variations;
      }
    }
    writeStore(store);
    return NextResponse.json({ ok: true, item, message: `Saved updates to "${item.name}".` });
  }

  if (body.action === "addMenuItem") {
    const cleanName = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    const validCat = store.categories.find((c) => c.id === body.categoryId);
    if (cleanName.length < 2 || !validCat) {
      return NextResponse.json(
        { ok: false, message: "Please provide a valid meal name and category." },
        { status: 400 }
      );
    }
    const baseSlug = sanitizeSlug(cleanName, "dish");
    let uniqueId = baseSlug;
    let counter = 2;
    while (store.menu.some((m) => m.id === uniqueId)) {
      uniqueId = `${baseSlug}-${counter++}`;
    }
    const priceNaira =
      typeof body.priceNaira === "number" && Number.isFinite(body.priceNaira) && body.priceNaira >= 0
        ? Math.round(body.priceNaira)
        : 0;
    const desc = typeof body.description === "string" ? body.description.trim().slice(0, 260) : "";
    const img = typeof body.image === "string" && body.image.trim() ? body.image.trim() : null;
    const sanitizedVars = sanitizeVariations(body.variations);

    const newItem: MenuItem = {
      id: uniqueId,
      name: cleanName,
      categoryId: validCat.id,
      priceNaira,
      image: img,
      available: typeof body.available === "boolean" ? body.available : true,
      archived: false,
      ...(desc ? { description: desc } : {}),
      ...(sanitizedVars ? { variations: sanitizedVars } : {}),
    };
    store.menu.push(newItem);
    store.deletedMenuIds = (store.deletedMenuIds ?? []).filter((id) => id !== uniqueId);
    writeStore(store);
    return NextResponse.json({ ok: true, item: newItem });
  }

  if (body.action === "deleteMenuItem" && body.itemId) {
    const before = store.menu.length;
    store.menu = store.menu.filter((m) => m.id !== body.itemId);
    if (store.menu.length === before) {
      return NextResponse.json({ ok: false, message: "Menu item not found." }, { status: 404 });
    }
    const deleted = new Set(store.deletedMenuIds ?? []);
    deleted.add(body.itemId);
    store.deletedMenuIds = Array.from(deleted);
    writeStore(store);
    return NextResponse.json({ ok: true, deletedId: body.itemId });
  }

  // 5. NOTIFICATIONS & PUSH DEVICE REGISTRATIONS
  if (body.action === "markNotificationRead") {
    const now = new Date().toISOString();
    if (body.markAll) {
      store.notifications = (store.notifications ?? []).map((n) => ({
        ...n,
        readAt: n.readAt || now,
      }));
    } else if (body.notificationId) {
      const target = (store.notifications ?? []).find(
        (n) => n.id === body.notificationId
      );
      if (target && !target.readAt) {
        target.readAt = now;
      }
    }
    writeStore(store);
    return NextResponse.json({ ok: true, notifications: store.notifications });
  }

  if (body.action === "registerPushSubscription" && body.endpoint) {
    const endpoint = body.endpoint.trim().slice(0, 500);
    const deviceLabel =
      typeof body.deviceLabel === "string" && body.deviceLabel.trim()
        ? body.deviceLabel.trim().slice(0, 80)
        : "Operational Browser Device";
    const list = store.pushSubscriptions ?? [];
    if (!list.some((s) => s.endpoint === endpoint)) {
      list.unshift({
        id: crypto.randomUUID(),
        endpoint,
        deviceLabel,
        createdAt: new Date().toISOString(),
      });
      store.pushSubscriptions = list.slice(0, 20);
      writeStore(store);
    }
    return NextResponse.json({
      ok: true,
      pushSubscriptions: store.pushSubscriptions,
      message: "Device notification registration saved.",
    });
  }

  // 6. SETTINGS
  if (body.action === "updateSettings") {
    if (typeof body.takeawayFeeEnabled === "boolean") {
      store.settings.takeawayFeeEnabled = body.takeawayFeeEnabled;
    }
    if (typeof body.takeawayFeeNaira === "number" && body.takeawayFeeNaira >= 0) {
      store.settings.takeawayFeeNaira = Math.round(body.takeawayFeeNaira);
    }
    if (
      body.deliveryFeeNaira === null ||
      (typeof body.deliveryFeeNaira === "number" && body.deliveryFeeNaira >= 0)
    ) {
      store.settings.deliveryFeeNaira =
        body.deliveryFeeNaira === null ? null : Math.round(body.deliveryFeeNaira);
    }
    writeStore(store);
    return NextResponse.json({ ok: true, settings: store.settings });
  }

  return NextResponse.json({ ok: false, message: "Unsupported action." }, { status: 400 });
}
