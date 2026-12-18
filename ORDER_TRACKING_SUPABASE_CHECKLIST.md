# TIMELESS RESTAURANT — SUPABASE, ORDER TRACKING & OPERATIONS CHECKLIST

> **Persistent Project Memory (`SUPABASE ACTIVATION TRIGGER`)**
> When the official Supabase project URL and API keys are supplied in environment variables, resume directly from this checklist. Connect the existing application seamlessly without duplicating orders, menu categories, dishes, reservations, or admin dashboards.

---

## 1. Existing Architecture Reused (Single Unified Platform)

- **Customer Menu & Dynamic Storefront:** [`GET /api/menu`](src/app/api/menu/route.ts) → [`src/components/CartProvider.tsx`](src/components/CartProvider.tsx) → [`src/components/FoodCatalogue.tsx`](src/components/FoodCatalogue.tsx) + [`src/components/FoodDetailModal.tsx`](src/components/FoodDetailModal.tsx)
  - Dynamically derives visible categories from live menu data (`archived` and empty categories omitted; Out-of-Stock items stay visible with `Out of Stock` badges and blocked add-to-cart).
  - Supports simple single-price dishes AND portion/size variations (`variations[]`) with per-variation pricing & availability.
- **Checkout & Historical Order Snapshots:** [`src/components/CheckoutClient.tsx`](src/components/CheckoutClient.tsx) → [`POST /api/orders`](src/app/api/orders/route.ts)
  - Revalidates item & variation availability against server truth; snapshots `variationId`, `variationName`, `unitPriceNaira`, and `lineTotalNaira` at order time so later admin price updates never alter historical orders.
- **Customer Tracking Routes:**
  - [`/track-order`](src/app/track-order/page.tsx) & [`/track-order/[orderReference]`](src/app/track-order/[orderReference]/page.tsx) → [`GET /api/orders/track`](src/app/api/orders/track/route.ts)
  - Requires cryptographic `trackingToken` OR normalized phone match (`0`/`+234`). Controlled 15s polling fallback active until Supabase Realtime is connected.
- **Reservations & Transactional Email:** [`POST /api/reservations`](src/app/api/reservations/route.ts) & [`src/lib/brevo.ts`](src/lib/brevo.ts)
  - Supports `PENDING`, `CONFIRMED`, `DECLINED` (with required email reason), `CANCELLED`, and `COMPLETED` + timestamped `statusHistory`.
- **Single Admin Operational Control Centre (`/admin`):**
  - [`src/components/AdminDashboard.tsx`](src/components/AdminDashboard.tsx) + [`src/components/admin/AdminMenuManager.tsx`](src/components/admin/AdminMenuManager.tsx)
  - [`GET/PATCH /api/admin/data`](src/app/api/admin/data/route.ts) & [`POST /api/admin/upload`](src/app/api/admin/upload/route.ts)
  - Manages Categories (create, rename, descriptions, images, reorder, archive/delete), Dishes (dual device upload + external URL input, variations, stock toggles, archiving), Orders (pickup vs delivery workflows, ETA notes, audit history), Reservations, Inbox Notifications, and Device Alert readiness.

---

## 2. Database Schema & Migrations Prepared

- **Migration 001:** [`supabase/migrations/001_timeless_order_tracking.sql`](supabase/migrations/001_timeless_order_tracking.sql)
  - Tables: `menu_items`, `store_settings`, `orders`, `order_items`, `order_status_history`, `reservations`, `analytics_counters`.
  - Indexes + RLS policies + initial `get_verified_order_tracking` RPC + Realtime publication for `orders` & `order_status_history`.
- **Migration 002:** [`supabase/migrations/002_dynamic_menu_notifications.sql`](supabase/migrations/002_dynamic_menu_notifications.sql)
  - Tables: `menu_categories`, `menu_variations`, `reservation_status_history`, `admin_notifications`, `push_subscriptions`.
  - Column additions: `menu_items.archived`, `order_items.variation_id`, `order_items.variation_name`, expanded `reservations.status` constraint.
  - Updated `get_verified_order_tracking` RPC returning variation snapshots cleanly.
  - RLS policies + Realtime publication for `reservations` & `admin_notifications`.
  - Supabase Storage note for `dish-images` bucket (`public` read, authenticated admin write).
- **Typed Models & Config Helper:** [`src/lib/supabase/types.ts`](src/lib/supabase/types.ts) & [`src/lib/supabase/config.ts`](src/lib/supabase/config.ts).

---

## 3. Security, Notification & Payment Dependencies

- **Notifications & Push Readiness:**
  - In-dashboard Inbox (`admin_notifications`) tracks distinct `NEW_ORDER` vs `NEW_RESERVATION` unread alerts with jump-to-item & mark-read sync, preserving existing sound chime and browser `Notification` triggers.
  - Service worker [`public/admin-sw.js`](public/admin-sw.js) handles `push` + `notificationclick` listeners ready for VAPID Web Push keys (`VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` + server `web-push` sender when operational push infrastructure is authorized).
- **Paystack (Deferred Pending Client Authorization):**
  - Backend webhook/init scaffolds remain ready; payment stays `UNPAID` until Paystack webhook verification confirms the amount.
- **Brevo Email (Deferred Pending Client Credentials):**
  - Email delivery activates when `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and `BREVO_RESTAURANT_NOTIFICATION_EMAIL` are set.
- **Analytics Separation:**
  - [`POST /api/analytics`](src/app/api/analytics/route.ts) stores privacy-safe counters separate from orders/reservations.

---

## 4. Checklist Status

### Completed Offline / Ready for Review
- [x] Dynamic Category Manager (create, rename, descriptions, images, reorder, archive/restore, empty-category hide logic)
- [x] Dynamic Dish Manager (dual file upload `/api/admin/upload` + external URL input, edit, archive/restore)
- [x] Multi-Variation / Portion Pricing + Per-Variation & Dish Out-of-Stock Protection + Historical Order Price Snapshots
- [x] Cart & Checkout Revalidation blocking Out-of-Stock items/variations before submission
- [x] Verified Customer Order Tracking (`/track-order`, `/track-order/[orderReference]`) with Pickup vs Delivery timelines
- [x] Single Unified `/admin` Control Centre with Inbox Notifications, Reservation Status Expansion, Order Lifecycle Controls & Audit History
- [x] Operational Device Alert & `/admin-sw.js` Web Push Listener Readiness
- [x] Additive SQL Migrations (`001` & `002`), RLS policies, RPC, and TypeScript schemas

### Pending External Activation (Automatically Resume When Credentials Are Provided)
- [ ] Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Install `@supabase/supabase-js` and apply migrations `001` + `002` in the official Timeless Restaurant Supabase project
- [ ] Seed initial categories (`7`) and dishes (`28`) into `menu_categories` & `menu_items`, and create Supabase Storage bucket `dish-images`
- [ ] Switch `/api/admin/upload` to store uploaded images in Supabase Storage `dish-images` for persistent cloud media across serverless deployments
- [ ] Switch `readStore`/`writeStore` operations to live Supabase queries + wire `supabase_realtime` subscriptions on tracking & `/admin`
- [ ] Supply `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` (+ `web-push` package) to activate background remote Web Push alerts alongside local Admin Inbox alerts
- [ ] Supply Brevo & Paystack credentials once authorized by client
