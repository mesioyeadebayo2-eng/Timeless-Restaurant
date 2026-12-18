"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_STORE_SETTINGS,
  getActiveVariations,
  getDefaultVariation,
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
  type StoreSettings,
} from "@/data/restaurant";

export interface CartEntry {
  itemId: string;
  variationId?: string;
  quantity: number;
}

export function getCartLineKey(itemId: string, variationId?: string): string {
  return variationId ? `${itemId}::${variationId}` : itemId;
}

export interface HydratedCartItem extends MenuItem {
  cartKey: string;
  variationId?: string;
  variationName?: string;
  effectivePriceNaira: number;
  isUnavailable: boolean;
  quantity: number;
  lineTotalNaira: number;
}

interface CartContextValue {
  categories: MenuCategory[];
  menuItems: MenuItem[];
  settings: StoreSettings;
  cartItems: HydratedCartItem[];
  hasUnavailableCartItems: boolean;
  itemCount: number;
  subtotalNaira: number;
  takeawayEnabled: boolean;
  takeawayUnitFeeNaira: number;
  takeawayQuantity: number;
  setTakeawayQuantity: (quantity: number) => void;
  takeawayFeeNaira: number;
  deliveryFeeNaira: number | null;
  totalNaira: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (itemId: string, quantity?: number, variationId?: string) => void;
  updateQuantity: (cartKeyOrItemId: string, quantity: number) => void;
  removeItem: (cartKeyOrItemId: string) => void;
  clearCart: () => void;
  refreshMenu: () => Promise<void>;
}

const STORAGE_KEY = "timeless_restaurant_cart_v1";
const TAKEAWAY_QTY_STORAGE_KEY = "timeless_restaurant_takeaway_qty_v1";
const CART_EVENT = "timeless-cart-change";

let memoryFallbackCart: string = "[]";
let memoryFallbackTakeawayQty: string = "1";

function readTakeawayQtySnapshot(): string {
  if (typeof window === "undefined") return "1";
  try {
    return window.localStorage.getItem(TAKEAWAY_QTY_STORAGE_KEY) || "1";
  } catch {
    return memoryFallbackTakeawayQty;
  }
}

function writeTakeawayQtySnapshot(qty: number): void {
  const clamped = String(Math.min(50, Math.max(0, Math.round(qty))));
  memoryFallbackTakeawayQty = clamped;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(TAKEAWAY_QTY_STORAGE_KEY, clamped);
    } catch {
      // ignore storage quota issues
    }
    window.dispatchEvent(new Event(CART_EVENT));
  }
}

function readCartSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(STORAGE_KEY) || "[]";
  } catch {
    return memoryFallbackCart;
  }
}

function writeCartSnapshot(entries: CartEntry[]): void {
  const serialized = JSON.stringify(entries);
  memoryFallbackCart = serialized;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // ignore storage quota issues
    }
    window.dispatchEvent(new Event(CART_EVENT));
  }
}

function subscribeCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CART_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CART_EVENT, handler);
  };
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<MenuCategory[]>(MENU_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const rawSnapshot = useSyncExternalStore(
    subscribeCart,
    readCartSnapshot,
    () => "[]"
  );

  const rawTakeawayQtySnapshot = useSyncExternalStore(
    subscribeCart,
    readTakeawayQtySnapshot,
    () => "1"
  );

  const takeawayQuantity = useMemo(() => {
    const parsed = Number(rawTakeawayQtySnapshot);
    if (!Number.isInteger(parsed) || parsed < 0) return 1;
    return Math.min(50, parsed);
  }, [rawTakeawayQtySnapshot]);

  const setTakeawayQuantity = useCallback((quantity: number) => {
    writeTakeawayQtySnapshot(quantity);
  }, []);

  const rawEntries = useMemo<CartEntry[]>(() => {
    try {
      const parsed = JSON.parse(rawSnapshot);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (e): e is CartEntry =>
            Boolean(
              e &&
                typeof e.itemId === "string" &&
                typeof e.quantity === "number" &&
                e.quantity > 0
            )
        )
        .map((e) => ({
          itemId: e.itemId,
          ...(typeof e.variationId === "string" && e.variationId
            ? { variationId: e.variationId }
            : {}),
          quantity: e.quantity,
        }));
    } catch {
      return [];
    }
  }, [rawSnapshot]);

  const refreshMenu = useCallback(async () => {
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        categories?: MenuCategory[];
        menu?: MenuItem[];
        settings?: StoreSettings;
      };
      if (data.ok && Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
      if (data.ok && Array.isArray(data.menu)) {
        setMenuItems(data.menu);
      }
      if (data.ok && data.settings) {
        setSettings(data.settings);
      }
    } catch {
      // keep default static menu
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/menu", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            categories?: MenuCategory[];
            menu?: MenuItem[];
            settings?: StoreSettings;
          } | null
        ) => {
          if (!active || !data?.ok) return;
          if (Array.isArray(data.categories)) setCategories(data.categories);
          if (Array.isArray(data.menu)) setMenuItems(data.menu);
          if (data.settings) setSettings(data.settings);
        }
      )
      .catch(() => {
        // keep default static menu
      });
    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback(
    (itemId: string, quantity = 1, variationId?: string) => {
      const item = menuItems.find((m) => m.id === itemId);
      if (item) {
        if (item.archived || !item.available) return;
        const vars = getActiveVariations(item);
        if (vars.length > 0) {
          const targetVar = variationId
            ? vars.find((v) => v.id === variationId)
            : getDefaultVariation(item);
          if (!targetVar || !targetVar.available) return;
          variationId = targetVar.id;
        }
      }

      const targetKey = getCartLineKey(itemId, variationId);
      const current = [...rawEntries];
      const idx = current.findIndex(
        (e) => getCartLineKey(e.itemId, e.variationId) === targetKey
      );
      if (idx >= 0) {
        current[idx] = {
          ...current[idx],
          quantity: Math.min(50, current[idx].quantity + quantity),
        };
      } else {
        current.push({
          itemId,
          ...(variationId ? { variationId } : {}),
          quantity: Math.min(50, Math.max(1, quantity)),
        });
      }
      writeCartSnapshot(current);
    },
    [rawEntries, menuItems]
  );

  const updateQuantity = useCallback(
    (cartKeyOrItemId: string, quantity: number) => {
      const matches = (e: CartEntry) =>
        getCartLineKey(e.itemId, e.variationId) === cartKeyOrItemId ||
        e.itemId === cartKeyOrItemId;

      if (quantity <= 0) {
        writeCartSnapshot(rawEntries.filter((e) => !matches(e)));
        return;
      }
      writeCartSnapshot(
        rawEntries.map((e) =>
          matches(e)
            ? { ...e, quantity: Math.min(50, Math.max(1, quantity)) }
            : e
        )
      );
    },
    [rawEntries]
  );

  const removeItem = useCallback(
    (cartKeyOrItemId: string) => {
      writeCartSnapshot(
        rawEntries.filter(
          (e) =>
            getCartLineKey(e.itemId, e.variationId) !== cartKeyOrItemId &&
            e.itemId !== cartKeyOrItemId
        )
      );
    },
    [rawEntries]
  );

  const clearCart = useCallback(() => {
    writeCartSnapshot([]);
    writeTakeawayQtySnapshot(1);
  }, []);

  const cartItems = useMemo<HydratedCartItem[]>(() => {
    const resolved: HydratedCartItem[] = [];
    for (const entry of rawEntries) {
      const menu = menuItems.find((m) => m.id === entry.itemId);
      if (!menu) continue;

      const vars = getActiveVariations(menu);
      let variationName: string | undefined;
      let effectivePriceNaira = menu.priceNaira;
      let variationUnavailable = false;
      let resolvedVariationId = entry.variationId;

      if (vars.length > 0) {
        const matchedVar = resolvedVariationId
          ? vars.find((v) => v.id === resolvedVariationId)
          : getDefaultVariation(menu);
        if (matchedVar) {
          resolvedVariationId = matchedVar.id;
          variationName = matchedVar.name;
          effectivePriceNaira = matchedVar.priceNaira;
          variationUnavailable = !matchedVar.available;
        } else {
          variationUnavailable = true;
        }
      }

      const isUnavailable = Boolean(
        menu.archived || !menu.available || variationUnavailable
      );

      resolved.push({
        ...menu,
        priceNaira: effectivePriceNaira,
        cartKey: getCartLineKey(menu.id, resolvedVariationId),
        ...(resolvedVariationId ? { variationId: resolvedVariationId } : {}),
        ...(variationName ? { variationName } : {}),
        effectivePriceNaira,
        isUnavailable,
        quantity: entry.quantity,
        lineTotalNaira: effectivePriceNaira * entry.quantity,
      });
    }
    return resolved;
  }, [rawEntries, menuItems]);

  const hasUnavailableCartItems = useMemo(
    () => cartItems.some((item) => item.isUnavailable),
    [cartItems]
  );

  const itemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotalNaira = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.lineTotalNaira, 0),
    [cartItems]
  );

  const takeawayEnabled = settings.takeawayFeeEnabled;
  const takeawayUnitFeeNaira = settings.takeawayFeeNaira;
  const takeawayFeeNaira =
    itemCount > 0 && takeawayEnabled
      ? takeawayUnitFeeNaira * takeawayQuantity
      : 0;

  const totalNaira = subtotalNaira + takeawayFeeNaira;

  const value = useMemo<CartContextValue>(
    () => ({
      categories,
      menuItems,
      settings,
      cartItems,
      hasUnavailableCartItems,
      itemCount,
      subtotalNaira,
      takeawayEnabled,
      takeawayUnitFeeNaira,
      takeawayQuantity,
      setTakeawayQuantity,
      takeawayFeeNaira,
      deliveryFeeNaira: settings.deliveryFeeNaira,
      totalNaira,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshMenu,
    }),
    [
      categories,
      menuItems,
      settings,
      cartItems,
      hasUnavailableCartItems,
      itemCount,
      subtotalNaira,
      takeawayEnabled,
      takeawayUnitFeeNaira,
      takeawayQuantity,
      setTakeawayQuantity,
      takeawayFeeNaira,
      totalNaira,
      isDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshMenu,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
