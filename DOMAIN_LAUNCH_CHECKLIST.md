# DOMAIN LAUNCH CHECKLIST — TIMELESS RESTAURANT

> **Persistent Project Memory (`DEFERRED ACTIVATION TRIGGER`)**
> When a permanent custom domain is purchased and supplied, resume directly from this checklist. Complete every domain-dependent task across code, Vercel, Cloudflare, and Google Search Console in one coordinated launch session and update each checkbox as completed.

---

## Current Project Architecture Baseline (Already Prepared)

- **Centralized Site URL Helper:** [`src/lib/siteConfig.ts`](src/lib/siteConfig.ts)
  - Reads `NEXT_PUBLIC_SITE_URL` as the single source of truth once configured.
  - Automatically blocks indexing on temporary Vercel Preview deployments (`VERCEL_ENV === "preview"`) and prevents temporary Vercel staging URLs from becoming canonical identity.
- **Metadata & Social Previews:** [`src/app/layout.tsx`](src/app/layout.tsx) + page-level `metadata` on `/`, `/menu`, `/gallery`, `/about`, `/reservations`, `/contact`.
- **Robots & Sitemap:** [`src/app/robots.ts`](src/app/robots.ts) and [`src/app/sitemap.ts`](src/app/sitemap.ts) dynamically inherit `getSiteUrl()`.
- **Structured Data (`Schema.org/Restaurant` + `Menu`):** [`src/app/layout.tsx`](src/app/layout.tsx) includes verified address, coordinates (`7.7573665, 4.5929432`), `Open 24 Hours` Mon–Sun, official logo (`/assets/timeless-restaurant-logo.webp`), and verified 7-category menu offerings.
- **CDN / Security / Cache Headers:** [`next.config.ts`](next.config.ts) enforces `no-store` on `/api/*`, `/admin/*`, `/checkout/*`, `/track-order/*`, immutable caching on `/images/*`, `/assets/*`, `/icons/*`, and revalidation headers on `/sw.js` & manifests.

---

## Outstanding Tasks Upon Permanent Domain Purchase

### 1. Code & Environment Variable Updates
- [ ] Obtain confirmed canonical origin from client (decide apex `https://domain.com` vs `https://www.domain.com`).
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the exact canonical HTTPS origin in:
  - `.env.local` (local verification)
  - Vercel Project Settings → Environment Variables (`Production`)
- [ ] Add permanent redirect rule in `next.config.ts` (`async redirects()`) redirecting:
  - Non-canonical host variant (e.g. `www.` → apex, or apex → `www.`) with `permanent: true` (HTTP 308).
  - Temporary `*.vercel.app` production alias requests (where applicable via `has: [{ type: "host", value: "<project>.vercel.app" }]`) to the canonical custom domain.
- [ ] Rebuild and verify all canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph `og:url`, and JSON-LD `@id` / `url` / `logo` / `hasMenu.url` point strictly to the permanent domain.

### 2. Vercel Production Configuration
- [ ] Connect GitHub repository `mesioyeadebayo2-eng/Timeless-Restaurant` (`main` branch) to Vercel.
- [ ] Configure all required server-side environment variables in Vercel (`Production` & `Preview` where safe):
  - `NEXT_PUBLIC_SITE_URL`
  - `ADMIN_PASSWORD` (distinct strong password, never shared in repo)
  - `ADMIN_SESSION_SECRET` (64+ char hex secret)
  - `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `BREVO_RESTAURANT_NOTIFICATION_EMAIL` (when Brevo account is activated)
  - `PAYSTACK_SECRET_KEY`, `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`, `PAYSTACK_WEBHOOK_SECRET` (only after Paystack authorization)
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (when Supabase project is added)
- [ ] Add the custom domain in **Vercel → Project Settings → Domains**.
- [ ] Verify HTTPS certificate issuance succeeds cleanly in Vercel.
- [ ] Confirm Vercel Preview deployments return `robots: noindex, nofollow`.

### 3. Cloudflare DNS, SSL/TLS, CDN & Security Setup
- [ ] Point domain nameservers to Cloudflare.
- [ ] Add Cloudflare DNS records pointing to Vercel's recommended CNAME (`cname.vercel-dns.com`) / apex `A` record (`76.76.21.21` or Vercel-assigned IP shown in dashboard). **Note:** During initial Vercel SSL verification, set proxy status cleanly as instructed by Vercel (or ensure ACME validation passes).
- [ ] Set **Cloudflare SSL/TLS Encryption Mode** to **Full (strict)** once origin SSL is active.
- [ ] Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites** in Cloudflare Edge Certificates.
- [ ] Configure Cloudflare Cache Rules / Page Rules:
  - **Bypass Cache** for `/api/*`, `/admin*`, `/checkout*`, `/track-order*` (do NOT cache dynamic orders, payments, or admin sessions).
  - **Cache Everything / Edge Cache** safely only for static `/images/*`, `/assets/*`, `/icons/*`, `/_next/static/*`.
- [ ] Enable **HTTP/2 & HTTP/3**, **Brotli** compression, and basic WAF/Bot protection without blocking legitimate WhatsApp/Google/Paystack webhooks (`/api/paystack/webhook`).
- [ ] Verify security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) pass through Cloudflare cleanly.

### 4. Google Search Console & Google Business Profile
- [ ] Verify domain ownership in **Google Search Console**:
  - Recommended: DNS TXT record in Cloudflare OR HTML meta tag via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` env var (already wired into `src/app/layout.tsx`).
- [ ] Submit production sitemap URL: `https://<permanent-domain>/sitemap.xml`.
- [ ] Run **URL Inspection** & **Request Indexing** for `/`, `/menu`, `/reservations`, `/contact`, `/gallery`, `/about`.
- [ ] Test Rich Results & Schema validation (`Restaurant` + `Menu` JSON-LD) using Google Rich Results Test.
- [ ] Test WhatsApp / Open Graph preview card sharing with the permanent domain.
- [ ] Update the restaurant's **Google Business Profile** (`TIMELESS RESTAURANT`, Monyashau Community, Jagun Onilo, Osogbo):
  - Set official Website URL to the permanent custom domain.
  - Confirm verified phone (`+234 916 742 5158`), 24-hour daily schedule, Dining/Pickup/Delivery attributes, and authentic food photos.

### 5. Post-Launch Verification Sign-Off
- [ ] Test end-to-end on mobile, tablet, desktop: `/`, `/menu`, `/gallery`, `/about`, `/reservations`, `/contact`, `/checkout`, `/track-order`, `/admin`.
- [ ] Verify customer PWA (`/manifest.webmanifest` + `/sw.js`) and owner Admin PWA (`/admin-manifest.webmanifest` + `/admin-sw.js`) install prompts work over production HTTPS.
- [ ] Confirm `*.vercel.app` does not remain indexed alongside the permanent domain.
