"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  formatMenuPrice,
  formatNaira,
  TAKEAWAY_CONTAINER_IMAGE,
  type MenuCategory,
  type MenuItem,
  type StoreSettings,
} from "@/data/restaurant";
import type {
  AdminNotification,
  AnalyticsSummary,
  OrderStatus,
  PaymentStatus,
  PushSubscriptionRecord,
  ReservationStatus,
  StoredOrder,
  StoredReservation,
} from "@/lib/store";
import {
  getAllowedAdminStatuses,
  getCustomerStatusLabel,
  isTerminalOrderStatus,
} from "@/lib/orderLifecycle";
import { AdminMenuManager } from "./admin/AdminMenuManager";
import { useCart } from "./CartProvider";

function playAlertChime(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Ignore browser autoplay restrictions until user interaction
  }
}

export function AdminDashboard() {
  const { refreshMenu } = useCart();
  const [status, setStatus] = useState<"loading" | "unconfigured" | "locked" | "ready">("loading");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "reservations" | "menu" | "settings">("orders");
  const [orderFilter, setOrderFilter] = useState<"all" | "active" | "completed" | OrderStatus>("all");
  const [orderSearch, setOrderSearch] = useState("");

  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [reservations, setReservations] = useState<StoredReservation[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [pushSubscriptions, setPushSubscriptions] = useState<PushSubscriptionRecord[]>([]);
  const [pushConfigured, setPushConfigured] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [settings, setSettings] = useState<StoreSettings>({
    takeawayFeeEnabled: false,
    takeawayFeeNaira: 300,
    deliveryFeeNaira: null,
  });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [newAlertBanner, setNewAlertBanner] = useState<string | null>(null);
  const [showInbox, setShowInbox] = useState(false);
  const [browserPerm, setBrowserPerm] = useState<string>(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  const knownOrderIdsRef = useRef<Set<string> | null>(null);
  const knownReservationIdsRef = useRef<Set<string> | null>(null);

  const applyStoreSnapshot = useCallback(
    (
      data: {
        orders?: StoredOrder[];
        reservations?: StoredReservation[];
        categories?: MenuCategory[];
        menu?: MenuItem[];
        notifications?: AdminNotification[];
        pushSubscriptions?: PushSubscriptionRecord[];
        pushConfigured?: boolean;
        settings?: StoreSettings;
        analytics?: AnalyticsSummary;
      },
      notifyOnNew: boolean
    ) => {
      const nextOrders = Array.isArray(data.orders) ? data.orders : [];
      const nextReservations = Array.isArray(data.reservations) ? data.reservations : [];

      if (notifyOnNew && knownOrderIdsRef.current && knownReservationIdsRef.current) {
        const addedOrders = nextOrders.filter((o) => !knownOrderIdsRef.current?.has(o.id));
        const addedReservations = nextReservations.filter(
          (r) => !knownReservationIdsRef.current?.has(r.id)
        );
        if (addedOrders.length > 0 || addedReservations.length > 0) {
          const msg = [
            addedOrders.length > 0 ? `${addedOrders.length} new order(s)` : null,
            addedReservations.length > 0 ? `${addedReservations.length} new reservation(s)` : null,
          ]
            .filter(Boolean)
            .join(" & ");
          setNewAlertBanner(`Incoming activity: ${msg}`);
          if (alertsEnabled) {
            playAlertChime();
            if (typeof Notification !== "undefined" && Notification.permission === "granted") {
              try {
                new Notification("TIMELESS ADMIN", {
                  body: `Received ${msg}.`,
                  icon: "/admin-icons/icon-192.png",
                });
              } catch {
                // Ignore Notification errors on unsupported platforms
              }
            }
          }
        }
      }

      knownOrderIdsRef.current = new Set(nextOrders.map((o) => o.id));
      knownReservationIdsRef.current = new Set(nextReservations.map((r) => r.id));

      setOrders(nextOrders);
      setReservations(nextReservations);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.menu)) setMenu(data.menu);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      if (Array.isArray(data.pushSubscriptions)) setPushSubscriptions(data.pushSubscriptions);
      if (typeof data.pushConfigured === "boolean") setPushConfigured(data.pushConfigured);
      if (data.settings) setSettings(data.settings);
      if (data.analytics) setAnalytics(data.analytics);
      setStatus("ready");
    },
    [alertsEnabled]
  );

  const loadData = useCallback(
    async (notifyOnNew = false) => {
      try {
        const res = await fetch("/api/admin/data", { cache: "no-store" });
        if (res.status === 503) {
          setStatus("unconfigured");
          return;
        }
        if (res.status === 401) {
          setStatus("locked");
          return;
        }
        const data = (await res.json()) as {
          ok: boolean;
          orders?: StoredOrder[];
          reservations?: StoredReservation[];
          menu?: MenuItem[];
          settings?: StoreSettings;
        };
        if (data.ok) {
          applyStoreSnapshot(data, notifyOnNew);
        }
      } catch {
        setStatus("locked");
      }
    },
    [applyStoreSnapshot]
  );

  useEffect(() => {
    let active = true;
    // Always clear any prior cookie and require password entry whenever /admin is opened fresh
    fetch("/api/admin/logout", { method: "POST" })
      .catch(() => null)
      .then(() => fetch("/api/admin/data", { cache: "no-store" }))
      .then((res) => {
        if (!active) return;
        if (res.status === 503) {
          setStatus("unconfigured");
          return;
        }
        setStatus("locked");
      })
      .catch(() => {
        if (active) setStatus("locked");
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-lock /admin after 15 minutes of inactivity if left unattended on a device
  useEffect(() => {
    if (status !== "ready") return;
    const IDLE_MS = 15 * 60 * 1000;
    let idleTimer: number;

    const resetIdleTimer = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
        setStatus("locked");
        setFeedback("Admin session locked automatically after 15 minutes of inactivity.");
      }, IDLE_MS);
    };

    resetIdleTimer();
    const events = ["mousedown", "keydown", "touchstart", "scroll"] as const;
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    return () => {
      window.clearTimeout(idleTimer);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, [status]);

  useEffect(() => {
    if (status !== "ready" || !autoRefresh) return;
    const timer = window.setInterval(() => {
      void loadData(true);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [status, autoRefresh, loadData]);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.readAt),
    [notifications]
  );

  const handleOpenNotification = async (notif: AdminNotification) => {
    setShowInbox(false);
    if (notif.kind === "NEW_ORDER") {
      setTab("orders");
      setOrderSearch(notif.reference);
    } else {
      setTab("reservations");
    }
    if (!notif.readAt) {
      await patchAdmin(
        { action: "markNotificationRead", notificationId: notif.id },
        notif.id,
        `Opened ${notif.reference}.`
      );
    }
  };

  const handleEnableDeviceAlerts = async () => {
    if (typeof Notification === "undefined") {
      setFeedback("Browser notifications are not supported on this device/browser.");
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setBrowserPerm(perm);
      if (perm === "granted") {
        setAlertsEnabled(true);
        playAlertChime();
        if ("serviceWorker" in navigator) {
          const reg = await navigator.serviceWorker.ready;
          const existingSub = await reg.pushManager?.getSubscription().catch(() => null);
          const endpoint =
            existingSub?.endpoint || `local-device://${window.location.host}/${navigator.userAgent.slice(0, 32)}`;
          await patchAdmin(
            {
              action: "registerPushSubscription",
              endpoint,
              deviceLabel: navigator.platform || "Operational Browser",
            },
            "push-sub",
            "Operational device alert permission enabled."
          );
        }
        new Notification("TIMELESS ADMIN", {
          body: "Operational alerts enabled on this device.",
          icon: "/admin-icons/icon-192.png",
        });
      } else {
        setFeedback(`Browser notification permission state: ${perm}.`);
      }
    } catch {
      setFeedback("Could not request notification permission.");
    }
  };

  const handleToggleAlerts = () => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    if (next) {
      playAlertChime();
      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        void Notification.requestPermission().then((perm) => setBrowserPerm(perm)).catch(() => {});
      }
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!res.ok || !data.ok) {
      setAuthError(data.message || "Authentication failed.");
      return;
    }
    setPassword("");
    knownOrderIdsRef.current = null;
    knownReservationIdsRef.current = null;
    await loadData(false);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setStatus("locked");
  };

  const patchAdmin = async (
    payload: Record<string, unknown>,
    id: string,
    successMsg = "Changes saved."
  ): Promise<boolean> => {
    setSavingId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/data", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const resJson = (await res.json().catch(() => null)) as { message?: string } | null;
      if (res.ok) {
        await loadData(false);
        await refreshMenu();
        setFeedback(resJson?.message || successMsg);
        return true;
      }
      setFeedback(resJson?.message || "Could not save changes.");
      return false;
    } finally {
      setSavingId(null);
    }
  };

  const kpis = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === "PAID");
    const unpaidActiveOrders = orders.filter(
      (o) => o.paymentStatus !== "PAID" && !isTerminalOrderStatus(o.orderStatus)
    );
    const paidRevenueNaira = paidOrders.reduce((s, o) => s + o.totalNaira, 0);
    const unpaidValueNaira = unpaidActiveOrders.reduce((s, o) => s + o.totalNaira, 0);
    const pendingOrdersCount = orders.filter(
      (o) => o.orderStatus === "PENDING_CONFIRMATION"
    ).length;
    const pendingReservationsCount = reservations.filter((r) => r.status === "PENDING").length;
    return {
      totalOrders: orders.length,
      pendingOrdersCount,
      paidRevenueNaira,
      unpaidValueNaira,
      pendingReservationsCount,
    };
  }, [orders, reservations]);

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderFilter === "active" && isTerminalOrderStatus(order.orderStatus)) {
        return false;
      }
      if (orderFilter === "completed" && !isTerminalOrderStatus(order.orderStatus)) {
        return false;
      }
      if (
        orderFilter !== "all" &&
        orderFilter !== "active" &&
        orderFilter !== "completed" &&
        order.orderStatus !== orderFilter
      ) {
        return false;
      }
      if (query) {
        const hay = `${order.reference} ${order.customerName} ${order.customerPhone}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [orders, orderFilter, orderSearch]);

  if (status === "loading") {
    return (
      <div className="border border-white/10 bg-[#090808] p-8 text-sm text-[#c7c7c7]">
        Checking owner authorization...
      </div>
    );
  }

  if (status === "unconfigured") {
    return (
      <div className="max-w-xl border border-[#fdd835]/50 bg-[#090808] p-8 space-y-4">
        <p className="eyebrow text-[#fdd835]">Owner Access Not Configured</p>
        <h2 className="font-display text-2xl font-bold text-white">
          Set ADMIN_PASSWORD to unlock the Owner Dashboard
        </h2>
        <p className="text-sm leading-relaxed text-[#c7c7c7]">
          For security, the Owner / Admin dashboard remains locked until{" "}
          <code className="text-white">ADMIN_PASSWORD</code> is set in your server environment
          variables (<code className="text-white">.env.local</code> or Vercel Environment Variables).
        </p>
      </div>
    );
  }

  if (status === "locked") {
    return (
      <form
        onSubmit={handleLogin}
        className="max-w-md border border-white/15 bg-[#090808] p-8 space-y-5"
      >
        <div>
          <p className="eyebrow text-[#fdd835]">Protected Owner Portal</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Sign in to Admin
          </h2>
        </div>

        <div>
          <label htmlFor="admin-pass" className="eyebrow mb-2 block text-white/85">
            Admin Password
          </label>
          <input
            id="admin-pass"
            type="password"
            autoComplete="off"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter ADMIN_PASSWORD"
            className="w-full border border-white/15 bg-[#010200] px-4 py-3 text-sm text-white focus:border-[#f4161c] focus:outline-none"
          />
        </div>

        {authError && <p className="text-xs text-[#f4161c]">{authError}</p>}

        <button
          type="submit"
          className="w-full border border-[#f4161c] bg-[#a40b07] px-6 py-3 text-sm font-medium text-white hover:bg-[#f4161c]"
        >
          Unlock Dashboard
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-8">
      {/* Sales & Operations KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-white/10 bg-[#090808] p-5">
          <p className="eyebrow text-white/55">Paid Sales</p>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-400">
            {formatNaira(kpis.paidRevenueNaira)}
          </p>
          <p className="mt-1 text-xs text-white/50">Verified paid orders</p>
        </div>

        <div className="border border-white/10 bg-[#090808] p-5">
          <p className="eyebrow text-white/55">Unpaid Active</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#fdd835]">
            {formatNaira(kpis.unpaidValueNaira)}
          </p>
          <p className="mt-1 text-xs text-white/50">Awaiting settlement</p>
        </div>

        <div className="border border-white/10 bg-[#090808] p-5">
          <p className="eyebrow text-white/55">Orders</p>
          <p className="mt-2 font-display text-2xl font-bold text-white">{kpis.totalOrders}</p>
          <p className="mt-1 text-xs text-white/50">{kpis.pendingOrdersCount} awaiting confirmation</p>
        </div>

        <div className="border border-white/10 bg-[#090808] p-5">
          <p className="eyebrow text-white/55">Reservations</p>
          <p className="mt-2 font-display text-2xl font-bold text-white">{reservations.length}</p>
          <p className="mt-1 text-xs text-white/50">{kpis.pendingReservationsCount} pending review</p>
        </div>
      </div>

      {/* Navigation Tabs + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex flex-wrap gap-2">
          {(["orders", "reservations", "menu", "settings"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.12em] ${
                tab === key
                  ? "border-[#f4161c] bg-[#a40b07] text-white"
                  : "border-white/15 bg-[#090808] text-[#c7c7c7] hover:border-white/40"
              }`}
            >
              {key === "orders"
                ? `Orders (${orders.length})`
                : key === "reservations"
                ? `Reservations (${reservations.length})`
                : key === "menu"
                ? `Menu & Images (${menu.length})`
                : "Fees & Settings"}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInbox((v) => !v)}
            className={`border px-3 py-2 text-xs uppercase tracking-[0.12em] ${
              unreadNotifications.length > 0
                ? "border-[#f4161c] bg-[#a40b07] text-white"
                : "border-white/20 bg-[#090808] text-[#c7c7c7] hover:border-white"
            }`}
          >
            Inbox ({unreadNotifications.length} unread)
          </button>
          <button
            type="button"
            onClick={handleToggleAlerts}
            className={`border px-3 py-2 text-xs uppercase tracking-[0.12em] ${
              alertsEnabled
                ? "border-[#fdd835]/50 bg-[#fdd835]/10 text-[#fdd835]"
                : "border-white/20 text-[#c7c7c7] hover:border-white"
            }`}
          >
            {alertsEnabled ? "Sound Alerts: On" : "Sound Alerts: Off"}
          </button>
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`border px-3 py-2 text-xs uppercase tracking-[0.12em] ${
              autoRefresh
                ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300"
                : "border-white/20 text-[#c7c7c7] hover:border-white"
            }`}
          >
            {autoRefresh ? "Live Sync: On (15s)" : "Live Sync: Off"}
          </button>
          <button
            type="button"
            onClick={() => void loadData(false)}
            className="border border-white/20 px-3 py-2 text-xs uppercase tracking-[0.12em] text-[#c7c7c7] hover:border-white hover:text-white"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.12em] text-[#c7c7c7] hover:border-white hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>

      {showInbox && (
        <section
          aria-label="Notifications Inbox"
          className="border border-white/15 bg-[#090808] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="eyebrow text-[#fdd835]">
                Notifications Center ({unreadNotifications.length} unread)
              </p>
              <p className="text-xs text-white/60">
                Distinct alerts for incoming food orders and table reservations. Click any alert to open it directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {unreadNotifications.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    void patchAdmin(
                      { action: "markNotificationRead", markAll: true },
                      "mark-all-read",
                      "All notifications marked read."
                    )
                  }
                  className="border border-white/20 px-3 py-1.5 text-[11px] uppercase tracking-wider text-white hover:border-[#fdd835]"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowInbox(false)}
                className="border border-white/20 px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#c7c7c7]"
              >
                Close
              </button>
            </div>
          </div>

          {notifications.length === 0 ? (
            <p className="text-xs text-[#c7c7c7]">
              No operational notifications yet. New orders and reservations appear here automatically.
            </p>
          ) : (
            <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {notifications.map((notif) => (
                <li
                  key={notif.id}
                  className={`flex flex-wrap items-center justify-between gap-3 border p-3 ${
                    notif.readAt
                      ? "border-white/10 bg-[#010200]/60 opacity-75"
                      : "border-[#f4161c]/60 bg-[#a40b07]/15"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`border px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${
                          notif.kind === "NEW_ORDER"
                            ? "border-[#fdd835]/50 text-[#fdd835]"
                            : "border-emerald-400/50 text-emerald-300"
                        }`}
                      >
                        {notif.kind === "NEW_ORDER" ? "ORDER" : "RESERVATION"}
                      </span>
                      <p className="text-xs font-semibold text-white">{notif.title}</p>
                      {!notif.readAt && (
                        <span className="h-2 w-2 rounded-full bg-[#f4161c]" aria-label="Unread" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#c7c7c7]">{notif.summary}</p>
                    <p className="mt-0.5 text-[10px] text-white/45">
                      {new Date(notif.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleOpenNotification(notif)}
                    className="border border-white/25 bg-[#010200] px-3 py-1.5 text-[11px] uppercase tracking-wider text-white hover:border-[#f4161c]"
                  >
                    Open →
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {newAlertBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 border border-emerald-500/60 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200"
        >
          <span>{newAlertBanner}</span>
          <button
            type="button"
            onClick={() => setNewAlertBanner(null)}
            className="text-white/70 underline hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {feedback && (
        <p role="status" className="border border-white/20 bg-[#090808] px-4 py-2.5 text-xs text-[#fdd835]">
          {feedback}
        </p>
      )}

      {/* ORDERS TAB */}
      {tab === "orders" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(["all", "active", "completed"] as const).map((filterKey) => (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setOrderFilter(filterKey)}
                  className={`border px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                    orderFilter === filterKey
                      ? "border-white bg-white/10 text-white"
                      : "border-white/15 text-white/60 hover:text-white"
                  }`}
                >
                  {filterKey === "all"
                    ? "All Orders"
                    : filterKey === "active"
                    ? "Active Queue"
                    : "Completed / Closed"}
                </button>
              ))}

              <select
                aria-label="Filter orders by status"
                value={
                  orderFilter === "all" || orderFilter === "active" || orderFilter === "completed"
                    ? ""
                    : orderFilter
                }
                onChange={(e) =>
                  setOrderFilter((e.target.value as OrderStatus) || "all")
                }
                className="border border-white/15 bg-[#090808] px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-white"
              >
                <option value="">Specific Status...</option>
                <option value="PENDING_CONFIRMATION">Order Placed</option>
                <option value="CONFIRMED">Accepted</option>
                <option value="PREPARING">Preparing</option>
                <option value="READY">Ready</option>
                <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                <option value="DELIVERED">Delivered</option>
                <option value="COLLECTED">Collected</option>
                <option value="COMPLETED">Completed</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <input
              type="search"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search reference, customer, phone..."
              className="w-full sm:w-72 border border-white/15 bg-[#090808] px-3.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#f4161c] focus:outline-none"
            />
          </div>

          {filteredOrders.length === 0 ? (
            <div className="border border-white/10 bg-[#090808] p-8 text-sm text-[#c7c7c7]">
              No matching orders in this view. Orders placed via /checkout will appear here automatically.
            </div>
          ) : (
            filteredOrders.map((order) => (
              <AdminOrderCard
                key={order.id}
                order={order}
                saving={savingId === order.id}
                onUpdate={(payload) =>
                  void patchAdmin(
                    { action: "updateOrder", orderId: order.id, ...payload },
                    order.id
                  )
                }
              />
            ))
          )}
        </div>
      )}

      {/* RESERVATIONS TAB */}
      {tab === "reservations" && (
        <div className="space-y-4">
          {reservations.length === 0 ? (
            <div className="border border-white/10 bg-[#090808] p-8 text-sm text-[#c7c7c7]">
              No table reservation requests recorded yet. Requests submitted via /reservations will appear here.
            </div>
          ) : (
            reservations.map((resv) => (
              <ReservationAdminCard
                key={resv.id}
                resv={resv}
                saving={savingId === resv.id}
                onDecide={(reservationStatus, decisionReason) =>
                  void patchAdmin(
                    {
                      action: "updateReservation",
                      reservationId: resv.id,
                      reservationStatus,
                      decisionReason,
                    },
                    resv.id,
                    `Reservation ${resv.referenceId} marked ${reservationStatus}.`
                  )
                }
              />
            ))
          )}
        </div>
      )}

      {/* MENU & IMAGES TAB */}
      {tab === "menu" && (
        <AdminMenuManager
          categories={categories}
          menu={menu}
          savingId={savingId}
          onPatch={patchAdmin}
        />
      )}

      {/* SETTINGS TAB */}
      {tab === "settings" && (
        <div className="max-w-xl border border-white/10 bg-[#090808] p-6 space-y-5">
          <h3 className="font-display text-xl font-bold text-white">
            Takeaway &amp; Delivery Configuration
          </h3>

          <div className="flex items-center gap-4 border border-white/10 bg-[#010200] p-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden border border-white/15">
              <Image
                src={TAKEAWAY_CONTAINER_IMAGE}
                alt="Takeaway food container"
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <p className="text-xs leading-relaxed text-[#c7c7c7]">
              Configurable Takeaway Pack packaging (label removed). Disabled by default
              until confirmed by the restaurant.
            </p>
          </div>

          <label className="flex items-center gap-3 text-sm text-[#f8f2f2]">
            <input
              type="checkbox"
              checked={settings.takeawayFeeEnabled}
              onChange={(e) =>
                setSettings((s) => ({ ...s, takeawayFeeEnabled: e.target.checked }))
              }
              className="h-4 w-4 accent-[#a40b07]"
            />
            <span>Enable Takeaway Pack fee (₦{settings.takeawayFeeNaira}) at checkout</span>
          </label>

          <div>
            <label htmlFor="adm-takeaway" className="eyebrow mb-2 block">
              Takeaway Fee (₦)
            </label>
            <input
              id="adm-takeaway"
              type="number"
              min={0}
              value={settings.takeawayFeeNaira}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  takeawayFeeNaira: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full border border-white/15 bg-[#010200] px-4 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="adm-delivery" className="eyebrow mb-2 block">
              Delivery Fee (₦ — leave blank if unconfirmed)
            </label>
            <input
              id="adm-delivery"
              type="number"
              min={0}
              value={settings.deliveryFeeNaira ?? ""}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  deliveryFeeNaira: e.target.value === "" ? null : Number(e.target.value),
                }))
              }
              placeholder="Unconfirmed"
              className="w-full border border-white/15 bg-[#010200] px-4 py-2.5 text-sm text-white"
            />
          </div>

          <button
            type="button"
            disabled={savingId === "settings"}
            onClick={() =>
              void patchAdmin({ action: "updateSettings", ...settings }, "settings")
            }
            className="border border-[#f4161c] bg-[#a40b07] px-6 py-3 text-sm font-medium text-white hover:bg-[#f4161c]"
          >
            Save Settings
          </button>

          {analytics && (
            <div className="mt-8 border-t border-white/10 pt-6 space-y-4">
              <div>
                <p className="eyebrow text-[#fdd835]">Website Analytics (Privacy-Safe)</p>
                <p className="mt-1 text-xs text-white/60">
                  Aggregated storefront funnel metrics — separated from order logs with zero personal customer data.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                <div className="border border-white/10 bg-[#010200] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-white/55">Total Views</p>
                  <p className="mt-1 font-display text-lg font-bold text-white">
                    {Object.values(analytics.pageViews).reduce((sum, n) => sum + n, 0)}
                  </p>
                </div>
                <div className="border border-white/10 bg-[#010200] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-white/55">Checkout Starts</p>
                  <p className="mt-1 font-display text-lg font-bold text-white">
                    {analytics.checkoutStarts}
                  </p>
                </div>
                <div className="border border-white/10 bg-[#010200] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-white/55">Orders Placed</p>
                  <p className="mt-1 font-display text-lg font-bold text-emerald-400">
                    {analytics.orderSubmissions}
                  </p>
                </div>
                <div className="border border-white/10 bg-[#010200] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-white/55">Unfinished Checkout</p>
                  <p className="mt-1 font-display text-lg font-bold text-[#fdd835]">
                    {Math.max(0, analytics.checkoutStarts - analytics.orderSubmissions)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Operational Device & Web Push Readiness */}
          <div className="mt-8 border-t border-white/10 pt-6 space-y-3">
            <p className="eyebrow text-[#fdd835]">Operational Device Notification Readiness</p>
            <p className="text-xs leading-relaxed text-[#c7c7c7]">
              Browser alerts permission: <strong className="text-white">{browserPerm}</strong> ·{" "}
              Remote Web Push VAPID server:{" "}
              <strong className={pushConfigured ? "text-emerald-300" : "text-[#fdd835]"}>
                {pushConfigured ? "Configured" : "Not configured yet (local browser alerts only)"}
              </strong>{" "}
              · Registered operational devices: <strong className="text-white">{pushSubscriptions.length}</strong>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleEnableDeviceAlerts()}
                className="border border-white/25 bg-[#010200] px-4 py-2 text-xs uppercase tracking-[0.1em] text-white hover:border-[#fdd835]"
              >
                Enable / Test Device Notification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminOrderCard({
  order,
  saving,
  onUpdate,
}: {
  order: StoredOrder;
  saving: boolean;
  onUpdate: (payload: {
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    estimatedTimeNote?: string;
    rejectionReason?: string;
  }) => void;
}) {
  const [draftEta, setDraftEta] = useState<string | null>(null);
  const etaNote = draftEta ?? order.estimatedTimeNote ?? "";
  const [rejectReason, setRejectReason] = useState(order.rejectionReason ?? "");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const allowedStatuses = getAllowedAdminStatuses(order.fulfillmentType);
  const history = order.statusHistory ?? [];
  const trackingHref = `/track-order/${encodeURIComponent(order.reference)}${
    order.trackingToken ? `?token=${encodeURIComponent(order.trackingToken)}` : ""
  }`;

  const getNextProgressionAction = (): { label: string; next: OrderStatus } | null => {
    switch (order.orderStatus) {
      case "PENDING_CONFIRMATION":
        return { label: "Accept Order", next: "CONFIRMED" };
      case "CONFIRMED":
        return { label: "Start Preparing", next: "PREPARING" };
      case "PREPARING":
        return {
          label: order.fulfillmentType === "pickup" ? "Ready for Pickup" : "Ready for Dispatch",
          next: "READY",
        };
      case "READY":
        return order.fulfillmentType === "pickup"
          ? { label: "Mark Collected", next: "COLLECTED" }
          : { label: "Out for Delivery", next: "OUT_FOR_DELIVERY" };
      case "OUT_FOR_DELIVERY":
        return { label: "Mark Delivered", next: "DELIVERED" };
      case "DELIVERED":
      case "COLLECTED":
        return { label: "Complete Order", next: "COMPLETED" };
      default:
        return null;
    }
  };

  const nextAction = getNextProgressionAction();

  return (
    <div className="border border-white/10 bg-[#090808] p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow text-[#fdd835]">
              {order.reference} · {order.fulfillmentType.toUpperCase()}
            </p>
            <span className="border border-white/20 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-white">
              {getCustomerStatusLabel(order.orderStatus, order.fulfillmentType)}
            </span>
            <span
              className={`border px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                order.paymentStatus === "PAID"
                  ? "border-emerald-500/50 text-emerald-300"
                  : "border-[#fdd835]/50 text-[#fdd835]"
              }`}
            >
              {order.paymentStatus}
            </span>
          </div>
          <h3 className="mt-1.5 font-display text-xl font-bold text-white">
            {order.customerName} — {order.customerPhone}
          </h3>
          {order.customerEmail && (
            <p className="mt-0.5 text-xs text-white/60">{order.customerEmail}</p>
          )}
          {order.deliveryAddress && (
            <p className="mt-1 text-xs text-[#c7c7c7]">Address: {order.deliveryAddress}</p>
          )}
          {order.notes && (
            <p className="mt-1 text-xs text-[#fdd835]/90">Notes: {order.notes}</p>
          )}
          {order.rejectionReason && (
            <p className="mt-1 text-xs text-[#f4161c]">Reason: {order.rejectionReason}</p>
          )}
        </div>

        <div className="text-right space-y-1">
          <p className="font-display text-xl font-bold text-white">
            {formatNaira(order.totalNaira)}
          </p>
          <p className="text-xs text-[#c7c7c7]">
            {new Date(order.createdAt).toLocaleString()}
          </p>
          <a
            href={trackingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-[11px] uppercase tracking-[0.1em] text-[#fdd835] underline underline-offset-4 hover:text-white"
          >
            Customer Tracking View ↗
          </a>
        </div>
      </div>

      <ul className="border-y border-white/10 py-3 text-sm text-[#c7c7c7] space-y-1">
        {order.items.map((item) => (
          <li key={`${item.itemId}-${item.variationId ?? "std"}`} className="flex justify-between">
            <span>
              {item.name}
              {item.variationName ? ` (${item.variationName})` : ""} × {item.quantity}
            </span>
            <span className="text-white">{formatMenuPrice(item.lineTotalNaira)}</span>
          </li>
        ))}
        {order.takeawayFeeNaira > 0 && (
          <li className="flex justify-between text-xs text-[#fdd835]">
            <span>Takeaway Pack × {order.takeawayQuantity ?? 1}</span>
            <span>{formatNaira(order.takeawayFeeNaira)}</span>
          </li>
        )}
      </ul>

      {/* Quick Operational Workflow Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {nextAction && (
          <button
            type="button"
            disabled={saving}
            onClick={() => onUpdate({ orderStatus: nextAction.next })}
            className="border border-emerald-500/60 bg-emerald-950/30 px-3.5 py-2 text-xs font-medium uppercase tracking-[0.1em] text-emerald-200 hover:bg-emerald-900/40 disabled:opacity-40"
          >
            {nextAction.label} →
          </button>
        )}

        {!isTerminalOrderStatus(order.orderStatus) && (
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setShowRejectBox((v) => !v);
              setLocalError(null);
            }}
            className="border border-[#f4161c]/60 px-3.5 py-2 text-xs uppercase tracking-[0.1em] text-[#f4161c] hover:bg-[#f4161c]/15 disabled:opacity-40"
          >
            Reject Order
          </button>
        )}

        <label className="text-xs uppercase tracking-[0.1em] text-[#c7c7c7]">
          Status:
          <select
            value={order.orderStatus}
            disabled={saving}
            onChange={(e) => {
              const targetStatus = e.target.value as OrderStatus;
              if (targetStatus === "REJECTED") {
                setShowRejectBox(true);
                return;
              }
              onUpdate({ orderStatus: targetStatus });
            }}
            className="ml-2 border border-white/20 bg-[#010200] px-3 py-1.5 text-xs text-white"
          >
            {allowedStatuses.map((st) => (
              <option key={st} value={st}>
                {getCustomerStatusLabel(st, order.fulfillmentType)}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs uppercase tracking-[0.1em] text-[#c7c7c7]">
          Payment:
          <select
            value={order.paymentStatus}
            disabled={saving}
            onChange={(e) =>
              onUpdate({ paymentStatus: e.target.value as PaymentStatus })
            }
            className="ml-2 border border-white/20 bg-[#010200] px-3 py-1.5 text-xs text-white"
          >
            <option value="UNPAID">UNPAID</option>
            <option value="PENDING">PENDING</option>
            <option value="PAID">PAID</option>
            <option value="FAILED">FAILED</option>
          </select>
        </label>
      </div>

      {/* Reject Reason Drawer */}
      {showRejectBox && (
        <div className="border border-[#f4161c]/50 bg-[#010200] p-4 space-y-2">
          <label className="block text-[10px] uppercase tracking-wider text-white/75">
            Reason for declining / rejecting order *
            <input
              type="text"
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                if (localError) setLocalError(null);
              }}
              placeholder="e.g. Requested item sold out, or outside delivery range"
              className="mt-1.5 w-full border border-white/15 bg-[#090808] px-3 py-2 text-xs text-white"
            />
          </label>
          {localError && <p className="text-xs text-[#f4161c]">{localError}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                if (!rejectReason.trim()) {
                  setLocalError("Please enter a short reason first.");
                  return;
                }
                onUpdate({
                  orderStatus: "REJECTED",
                  rejectionReason: rejectReason.trim(),
                });
                setShowRejectBox(false);
              }}
              className="border border-[#f4161c] bg-[#a40b07] px-3.5 py-1.5 text-xs uppercase tracking-[0.1em] text-white"
            >
              Confirm Rejection
            </button>
            <button
              type="button"
              onClick={() => setShowRejectBox(false)}
              className="border border-white/20 px-3 py-1.5 text-xs text-[#c7c7c7]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Estimated Time Note (active orders only) + Activity Log Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        {!isTerminalOrderStatus(order.orderStatus) &&
        order.orderStatus !== "DELIVERED" &&
        order.orderStatus !== "COLLECTED" ? (
          <div className="flex flex-1 min-w-[240px] items-center gap-2">
            <input
              type="text"
              aria-label={`Estimated time note for ${order.reference}`}
              value={etaNote}
              placeholder="Estimated time (default: 25–35 mins)"
              onChange={(e) => setDraftEta(e.target.value)}
              className="flex-1 border border-white/15 bg-[#010200] px-3 py-1.5 text-xs text-white placeholder:text-white/35"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                onUpdate({ estimatedTimeNote: etaNote });
                setDraftEta(null);
              }}
              className="border border-white/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-white hover:border-[#f4161c]"
            >
              Save ETA
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-white/45">Order finalized</span>
        )}

        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="text-[11px] uppercase tracking-[0.1em] text-white/65 hover:text-white"
        >
          {showHistory ? "Hide" : "Show"} Activity Log ({history.length})
        </button>
      </div>

      {showHistory && (
        <ul className="border-t border-white/10 pt-3 space-y-2 text-xs text-[#c7c7c7]">
          {[...history].reverse().map((item, idx) => (
            <li key={`${item.timestamp}-${idx}`} className="flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-white">
                  {getCustomerStatusLabel(item.status, order.fulfillmentType)}
                </strong>
                {item.note ? ` — ${item.note}` : ""}
              </span>
              <span className="text-white/50">
                {new Date(item.timestamp).toLocaleString()} ({item.actor})
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const DECLINE_PRESETS = [
  "Fully booked for that time slot",
  "Private event booking during those hours",
  "Please choose an alternative time",
];

function ReservationAdminCard({
  resv,
  saving,
  onDecide,
}: {
  resv: StoredReservation;
  saving: boolean;
  onDecide: (status: ReservationStatus, decisionReason: string) => void;
}) {
  const [reason, setReason] = useState(resv.decisionReason ?? "");
  const [localError, setLocalError] = useState<string | null>(null);

  const handleDecline = () => {
    if (!reason.trim()) {
      setLocalError("Please enter why this reservation is declined (emailed to the guest).");
      return;
    }
    setLocalError(null);
    onDecide("DECLINED", reason.trim());
  };

  return (
    <div className="border border-white/10 bg-[#090808] p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow text-[#fdd835]">{resv.referenceId}</p>
            <span
              className={`border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                resv.status === "CONFIRMED" || resv.status === "COMPLETED"
                  ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300"
                  : resv.status === "DECLINED" || resv.status === "CANCELLED"
                  ? "border-[#f4161c]/60 bg-[#f4161c]/15 text-[#f4161c]"
                  : "border-[#fdd835]/50 bg-[#fdd835]/10 text-[#fdd835]"
              }`}
            >
              {resv.status === "CONFIRMED" ? "APPROVED" : resv.status}
            </span>
            <span className="border border-white/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-white/60">
              {resv.emailSent ? "Request Email Sent" : "Email Pending"}
            </span>
            {resv.status !== "PENDING" && (
              <span className="border border-white/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-white/60">
                {resv.decisionEmailSent ? "Decision Email Sent" : "Decision Email Pending"}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 font-display text-xl font-bold text-white">
            {resv.name} — {resv.phone}
          </h3>
          <p className="mt-0.5 text-xs text-white/60">{resv.email}</p>
        </div>

        <div className="text-right text-sm">
          <p className="font-semibold text-white">
            {resv.date} · {resv.time}
          </p>
          <p className="text-xs text-[#c7c7c7]">{resv.guests} guest(s)</p>
        </div>
      </div>

      {resv.message && (
        <p className="border-y border-white/10 py-3 text-sm text-[#c7c7c7]">
          Guest Note: {resv.message}
        </p>
      )}

      {resv.decisionReason && (
        <p className="text-xs text-[#fdd835]">
          Saved Response Note: <span className="text-white">{resv.decisionReason}</span>
        </p>
      )}

      <div className="space-y-2.5 border-t border-white/10 pt-4">
        <label className="block text-[10px] uppercase tracking-[0.12em] text-white/65">
          Approval Note (Optional) / Decline Reason (Required to Decline — Sent via Brevo Email)
          <input
            type="text"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder="e.g. Table reserved near quiet corner, or reason why slot is unavailable..."
            className="mt-1.5 w-full border border-white/15 bg-[#010200] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#f4161c] focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap gap-1.5">
          {DECLINE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setReason(preset);
                setLocalError(null);
              }}
              className="border border-white/15 bg-[#010200] px-2.5 py-1 text-[10px] text-[#c7c7c7] hover:border-white/40 hover:text-white"
            >
              {preset}
            </button>
          ))}
        </div>

        {localError && <p className="text-xs text-[#f4161c]">{localError}</p>}

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setLocalError(null);
              onDecide("CONFIRMED", reason.trim());
            }}
            className="border border-emerald-500/60 bg-emerald-950/30 px-4 py-2 text-xs uppercase tracking-[0.1em] text-emerald-200 hover:bg-emerald-900/40 disabled:opacity-40"
          >
            Approve &amp; Email Guest
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleDecline}
            className="border border-[#f4161c]/70 bg-[#a40b07] px-4 py-2 text-xs uppercase tracking-[0.1em] text-white hover:bg-[#f4161c] disabled:opacity-40"
          >
            Decline with Reason &amp; Email
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setLocalError(null);
              onDecide("COMPLETED", reason.trim());
            }}
            className="border border-white/25 px-3.5 py-2 text-xs uppercase tracking-[0.1em] text-white hover:border-emerald-400 disabled:opacity-40"
          >
            Mark Completed
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setLocalError(null);
              onDecide("CANCELLED", reason.trim());
            }}
            className="border border-white/20 px-3.5 py-2 text-xs uppercase tracking-[0.1em] text-[#c7c7c7] hover:border-[#f4161c] disabled:opacity-40"
          >
            Cancel Booking
          </button>

          {resv.status !== "PENDING" && (
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setLocalError(null);
                onDecide("PENDING", "");
              }}
              className="border border-white/20 px-3.5 py-2 text-xs uppercase tracking-[0.1em] text-[#c7c7c7] hover:border-white disabled:opacity-40"
            >
              Reset Pending
            </button>
          )}
        </div>

        {Array.isArray(resv.statusHistory) && resv.statusHistory.length > 0 && (
          <ul className="border-t border-white/10 pt-3 space-y-1 text-[11px] text-[#c7c7c7]">
            {[...resv.statusHistory].reverse().map((entry, idx) => (
              <li key={`${entry.timestamp}-${idx}`} className="flex flex-wrap justify-between gap-2">
                <span>
                  <strong className="text-white">{entry.status}</strong>
                  {entry.note ? ` — ${entry.note}` : ""}
                </span>
                <span className="text-white/45">
                  {new Date(entry.timestamp).toLocaleString()} ({entry.actor})
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
