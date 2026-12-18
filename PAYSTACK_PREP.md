# Paystack Integration Blueprint — TIMELESS RESTAURANT

Paystack online payment is **prepared in code but intentionally inactive**. Do not add live keys or activate online payments until the client formally authorizes and funds payment gateway integration.

## Prepared Files
- `src/lib/paystack.ts`: Server-side `initializePaystackPayment`, `verifyPaystackTransaction`, and `verifyPaystackWebhookSignature` (HMAC-SHA512).
- `src/app/api/paystack/initialize/route.ts`: Returns `503` while unconfigured; initializes Paystack transactions once keys exist.
- `src/app/api/paystack/webhook/route.ts`: Verifies `x-paystack-signature`, re-verifies transaction amount & status against Paystack's API, and only marks matching orders as `PAID` & `CONFIRMED` after server verification.

## Required Client Steps Before Activation
1. Client registers and verifies their **Paystack** business account.
2. Client binds their settlement bank account directly inside their private Paystack Dashboard (never store or display bank account numbers in website code).
3. Add server environment variables in `.env.local` / Vercel:
   - `PAYSTACK_SECRET_KEY`
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`
   - `PAYSTACK_WEBHOOK_SECRET`
4. Configure Paystack Webhook URL to `https://<your-domain>/api/paystack/webhook`.
5. Test with Paystack test keys before switching to live keys.
