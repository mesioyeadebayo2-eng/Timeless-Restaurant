import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  DEFAULT_STORE_SETTINGS,
  getRomanNumeral,
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
  type StoreSettings,
} from "@/data/restaurant";
import type {
  FulfillmentType,
  OrderStatus,
  OrderStatusHistoryEntry,
  PaymentStatus,
  PublicOrderTrackingView,
} from "@/lib/orderLifecycle";

export type { OrderStatus, OrderStatusHistoryEntry, PaymentStatus, FulfillmentType };
export type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "DECLINED"
  | "CANCELLED"
  | "COMPLETED";

export interface ReservationStatusHistoryEntry {
  status: ReservationStatus;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface StoredReservation {
  id: string;
  referenceId: string;
  createdAt: string;
  updatedAt?: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  message: string;
  status: ReservationStatus;
  emailSent: boolean;
  decisionReason?: string;
  decisionEmailSent?: boolean;
  decisionUpdatedAt?: string;
  statusHistory?: ReservationStatusHistoryEntry[];
}

export interface StoredOrderItem {
  itemId: string;
  name: string;
  variationId?: string;
  variationName?: string;
  unitPriceNaira: number;
  quantity: number;
  lineTotalNaira: number;
}

export interface StoredOrder {
  id: string;
  reference: string;
  trackingToken?: string;
  createdAt: string;
  updatedAt?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  notes: string;
  items: StoredOrderItem[];
  subtotalNaira: number;
  takeawayQuantity?: number;
  takeawayFeeNaira: number;
  deliveryFeeNaira: number | null;
  totalNaira: number;
  paymentStatus: PaymentStatus;
  paymentReference: string | null;
  orderStatus: OrderStatus;
  statusHistory?: OrderStatusHistoryEntry[];
  estimatedTimeNote?: string;
  rejectionReason?: string;
}

export type AdminNotificationKind = "NEW_ORDER" | "NEW_RESERVATION";

export interface AdminNotification {
  id: string;
  kind: AdminNotificationKind;
  targetId: string;
  reference: string;
  title: string;
  summary: string;
  createdAt: string;
  readAt: string | null;
}

export interface PushSubscriptionRecord {
  id: string;
  endpoint: string;
  deviceLabel: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  pageViews: Record<string, number>;
  menuInteractions: number;
  checkoutStarts: number;
  orderSubmissions: number;
  lastUpdatedAt: string;
}

export interface StoreData {
  categories: MenuCategory[];
  deletedCategoryIds?: string[];
  menu: MenuItem[];
  deletedMenuIds?: string[];
  settings: StoreSettings;
  orders: StoredOrder[];
  reservations: StoredReservation[];
  notifications: AdminNotification[];
  pushSubscriptions: PushSubscriptionRecord[];
  analytics?: AnalyticsSummary;
}

const PRIMARY_DATA_FILE = path.join(process.cwd(), "data", "store.json");
const FALLBACK_DATA_FILE = path.join(os.tmpdir(), "timeless-restaurant-store.json");

function createEmptyAnalytics(): AnalyticsSummary {
  return {
    pageViews: {},
    menuInteractions: 0,
    checkoutStarts: 0,
    orderSubmissions: 0,
    lastUpdatedAt: new Date().toISOString(),
  };
}

function getInitialCategories(): MenuCategory[] {
  return MENU_CATEGORIES.map((cat, idx) => ({
    ...cat,
    sortOrder: cat.sortOrder ?? idx,
    archived: false,
  }));
}

function getInitialStore(): StoreData {
  return {
    categories: getInitialCategories(),
    deletedCategoryIds: [],
    menu: MENU_ITEMS.map((item) => ({ ...item, archived: false })),
    deletedMenuIds: [],
    settings: { ...DEFAULT_STORE_SETTINGS },
    orders: [],
    reservations: [],
    notifications: [],
    pushSubscriptions: [],
    analytics: createEmptyAnalytics(),
  };
}

function normalizeOrder(order: StoredOrder): StoredOrder {
  const history =
    Array.isArray(order.statusHistory) && order.statusHistory.length > 0
      ? order.statusHistory
      : [
          {
            status: order.orderStatus,
            timestamp: order.createdAt,
            actor: "System",
            note: "Order recorded",
          },
        ];

  return {
    ...order,
    updatedAt: order.updatedAt || history[history.length - 1]?.timestamp || order.createdAt,
    statusHistory: history,
  };
}

function normalizeReservation(reservation: StoredReservation): StoredReservation {
  const history =
    Array.isArray(reservation.statusHistory) && reservation.statusHistory.length > 0
      ? reservation.statusHistory
      : [
          {
            status: reservation.status,
            timestamp: reservation.decisionUpdatedAt || reservation.createdAt,
            actor: "System",
            note: reservation.decisionReason || "Reservation recorded",
          },
        ];

  return {
    ...reservation,
    updatedAt:
      reservation.updatedAt ||
      reservation.decisionUpdatedAt ||
      reservation.createdAt,
    statusHistory: history,
  };
}

function resolveReadableStorePath(): string | null {
  if (fs.existsSync(PRIMARY_DATA_FILE)) return PRIMARY_DATA_FILE;
  if (fs.existsSync(FALLBACK_DATA_FILE)) return FALLBACK_DATA_FILE;
  return null;
}

export function readStore(): StoreData {
  const existingPath = resolveReadableStorePath();
  if (!existingPath) {
    return getInitialStore();
  }

  try {
    const raw = fs.readFileSync(existingPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const base = getInitialStore();

    // Categories merge cleanly with defaults unless explicitly deleted
    const deletedCategoryIds = Array.isArray(parsed.deletedCategoryIds)
      ? parsed.deletedCategoryIds
      : [];
    const deletedCatSet = new Set(deletedCategoryIds);
    let mergedCategories: MenuCategory[];
    if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
      const seenCats = new Set<string>();
      mergedCategories = parsed.categories.map((cat, idx) => {
        seenCats.add(cat.id);
        return {
          ...cat,
          slug: cat.slug || cat.id,
          shortName: cat.shortName || cat.name,
          roman: cat.roman || getRomanNumeral(idx),
          sortOrder: typeof cat.sortOrder === "number" ? cat.sortOrder : idx,
          archived: Boolean(cat.archived),
        };
      });
      for (const baseCat of base.categories) {
        if (!seenCats.has(baseCat.id) && !deletedCatSet.has(baseCat.id)) {
          mergedCategories.push({
            ...baseCat,
            sortOrder: mergedCategories.length,
          });
        }
      }
    } else {
      mergedCategories = base.categories.filter((c) => !deletedCatSet.has(c.id));
    }

    mergedCategories.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    mergedCategories = mergedCategories.map((cat, idx) => ({
      ...cat,
      sortOrder: idx,
      roman: getRomanNumeral(idx),
    }));

    // Menu items merge cleanly
    const deletedIds = Array.isArray(parsed.deletedMenuIds) ? parsed.deletedMenuIds : [];
    const deletedSet = new Set(deletedIds);
    const baseById = new Map(base.menu.map((item) => [item.id, item]));
    let mergedMenu: MenuItem[];
    if (Array.isArray(parsed.menu) && parsed.menu.length > 0) {
      const seen = new Set<string>();
      mergedMenu = parsed.menu.map((item) => {
        seen.add(item.id);
        return {
          ...item,
          image: item.image ?? baseById.get(item.id)?.image ?? null,
          archived: Boolean(item.archived),
          variations: Array.isArray(item.variations) ? item.variations : undefined,
        };
      });
      for (const baseItem of base.menu) {
        if (!seen.has(baseItem.id) && !deletedSet.has(baseItem.id)) {
          mergedMenu.push({ ...baseItem });
        }
      }
    } else {
      mergedMenu = base.menu.filter((item) => !deletedSet.has(item.id));
    }

    const orders = Array.isArray(parsed.orders)
      ? parsed.orders.map(normalizeOrder)
      : [];

    const reservations = Array.isArray(parsed.reservations)
      ? parsed.reservations.map(normalizeReservation)
      : [];

    return {
      categories: mergedCategories,
      deletedCategoryIds,
      menu: mergedMenu,
      deletedMenuIds: deletedIds,
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
      },
      orders,
      reservations,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      pushSubscriptions: Array.isArray(parsed.pushSubscriptions)
        ? parsed.pushSubscriptions
        : [],
      analytics: parsed.analytics
        ? {
            pageViews: parsed.analytics.pageViews ?? {},
            menuInteractions: Number(parsed.analytics.menuInteractions ?? 0),
            checkoutStarts: Number(parsed.analytics.checkoutStarts ?? 0),
            orderSubmissions: Number(parsed.analytics.orderSubmissions ?? 0),
            lastUpdatedAt: parsed.analytics.lastUpdatedAt || new Date().toISOString(),
          }
        : createEmptyAnalytics(),
    };
  } catch {
    return getInitialStore();
  }
}

export function writeStore(data: StoreData): void {
  const serialized = JSON.stringify(data, null, 2);

  try {
    fs.mkdirSync(path.dirname(PRIMARY_DATA_FILE), { recursive: true });
    fs.writeFileSync(PRIMARY_DATA_FILE, serialized, "utf8");
    return;
  } catch {
    fs.writeFileSync(FALLBACK_DATA_FILE, serialized, "utf8");
  }
}

/**
 * Derives the public storefront catalogue dynamically:
 * - Excludes archived dishes and archived categories
 * - Excludes empty categories (categories with zero non-archived dishes)
 * - Preserves Out-of-Stock (available: false) dishes so customers see their status cleanly
 */
export function getPublicMenu(): {
  categories: MenuCategory[];
  menu: MenuItem[];
  settings: StoreSettings;
} {
  const store = readStore();
  const visibleMenu = store.menu.filter((item) => !item.archived);
  const populatedCategoryIds = new Set(visibleMenu.map((item) => item.categoryId));

  const activeCategories = store.categories
    .filter((cat) => !cat.archived && populatedCategoryIds.has(cat.id))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((cat, idx) => ({
      ...cat,
      roman: getRomanNumeral(idx),
    }));

  const activeCategorySet = new Set(activeCategories.map((c) => c.id));
  const publicMenu = visibleMenu.filter((item) => activeCategorySet.has(item.categoryId));

  return {
    categories: activeCategories,
    menu: publicMenu,
    settings: store.settings,
  };
}

export function appendAdminNotification(
  store: StoreData,
  entry: Omit<AdminNotification, "id" | "readAt">
): void {
  const list = store.notifications ?? [];
  const exists = list.some(
    (n) => n.kind === entry.kind && n.reference === entry.reference
  );
  if (exists) return;

  list.unshift({
    id: crypto.randomUUID(),
    readAt: null,
    ...entry,
  });

  // Cap stored notifications to the most recent 100 operational events
  store.notifications = list.slice(0, 100);
}

export function createOrderTrackingToken(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function buildPublicOrderView(order: StoredOrder): PublicOrderTrackingView {
  const normalized = normalizeOrder(order);
  return {
    reference: normalized.reference,
    createdAt: normalized.createdAt,
    updatedAt: normalized.updatedAt || normalized.createdAt,
    customerName: normalized.customerName,
    fulfillmentType: normalized.fulfillmentType,
    deliveryAddress: normalized.deliveryAddress,
    notes: normalized.notes,
    items: normalized.items.map((item) => ({
      itemId: item.itemId,
      name: item.name,
      variationId: item.variationId,
      variationName: item.variationName,
      unitPriceNaira: item.unitPriceNaira,
      quantity: item.quantity,
      lineTotalNaira: item.lineTotalNaira,
    })),
    subtotalNaira: normalized.subtotalNaira,
    takeawayQuantity:
      typeof normalized.takeawayQuantity === "number"
        ? normalized.takeawayQuantity
        : normalized.takeawayFeeNaira > 0
        ? 1
        : 0,
    takeawayFeeNaira: normalized.takeawayFeeNaira,
    deliveryFeeNaira: normalized.deliveryFeeNaira,
    totalNaira: normalized.totalNaira,
    paymentStatus: normalized.paymentStatus,
    paymentReference: normalized.paymentReference,
    orderStatus: normalized.orderStatus,
    statusHistory: normalized.statusHistory ?? [],
    estimatedTimeNote: normalized.estimatedTimeNote,
    rejectionReason: normalized.rejectionReason,
  };
}
