# Brevo Email Integration Guide — TIMELESS RESTAURANT

This project includes complete server-side Brevo transactional email readiness for both the **Reservation Request Form** (`/api/reservations`) and the **Customer Enquiry Form** (`/api/enquiries`).

> **Prototype Mode Safety:** While `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, or `RESTAURANT_NOTIFICATION_EMAIL` are left blank, the forms validate inputs normally and honestly report **Prototype Mode (no email sent)**. No email delivery is faked.

---

## 1. Create a Brevo Account
1. Go to [https://www.brevo.com](https://www.brevo.com) and sign up (you can start on the Free plan using your developer details for prototype testing, or the client's official business details once approved).
2. Complete account verification if prompted.

## 2. Verify a Sender Email (or Domain)
1. In Brevo, navigate to **Senders, Domains & Dedicated IPs → Senders**.
2. Click **Add a sender**, enter the sender name (e.g. `TIMELESS RESTAURANT`) and the sender email address you control (e.g. `bookings@timelessosogbo.com` or your personal/testing email for prototype approval).
3. Click the verification link Brevo sends to that email address.

## 3. Generate a Brevo API v3 Key
1. Click your profile menu in Brevo → **SMTP & API → API Keys**.
2. Click **Generate a new API key**, name it `timeless-restaurant-website`, and copy the key immediately (`xkeysib-...`).

## 4. Configure Local Environment Variables
1. Create a file named `.env.local` in the project root (`c:\Users\DELL\Downloads\resturant\.env.local`) based on `.env.example`:

```env
BREVO_API_KEY=xkeysib-your-real-api-key-here
BREVO_SENDER_EMAIL=verified-sender@yourdomain.com
BREVO_SENDER_NAME=TIMELESS RESTAURANT
RESTAURANT_NOTIFICATION_EMAIL=owner-or-developer@example.com
```

2. Restart the Next.js server (`npm run dev` or redeploy on Vercel/Netlify).
   - **Vercel / Netlify deployment:** Add those exact 4 keys under your hosting provider's **Environment Variables** settings (never prefix them with `NEXT_PUBLIC_`).

## 5. What Emails Are Sent Once Configured
- **Reservation Request Form (`/reservations` → `POST /api/reservations`):**
  1. **Restaurant Notification:** Sends guest name, email, phone, preferred date, preferred time, party size, notes, and a reference ID to `RESTAURANT_NOTIFICATION_EMAIL` with `replyTo` set to the guest's email.
  2. **Customer Confirmation:** Sends an automated receipt to the customer clearly stating that the booking is a **request only** until confirmed by TIMELESS RESTAURANT (`+234 916 742 5158`).
- **Customer Enquiry Form (`/contact` → `POST /api/enquiries`):**
  1. **Restaurant Notification:** Sends topic, contact info, message, and reference ID to `RESTAURANT_NOTIFICATION_EMAIL`.
  2. **Customer Confirmation:** Sends an acknowledgement email to the customer.

## 6. Testing After Configuration
1. Start the app (`npm run dev`).
2. Submit a test booking on `/reservations` using a real test email you can check.
3. Verify you receive both the **restaurant notification email** and the **customer confirmation email**, and confirm the UI displays the live green confirmation banner (`emailSent: true`).
