# TIMELESS RESTAURANT — Food Ordering & Dining Platform

Web platform for **TIMELESS RESTAURANT** in Monyashau Community, Jagun Onilo, Osogbo, Osun State, Nigeria.

## Pages & Features
- **Home (`/`) & Menu (`/menu`)**: Chowdeck-inspired food discovery with live search, sticky horizontal category navigation (`Rice and Main Dishes`, `Swallow`, `Proteins`, `Snacks`, `Shawarma`), meal detail modal, and persistent shopping cart (`localStorage`).
- **Checkout (`/checkout`)**: Pickup and Osogbo delivery ordering flow (`POST /api/orders`) with customer validation, accurate totals, WhatsApp order summary action, and prepared Paystack integration blueprint (currently inactive).
- **Owner / Admin (`/admin`)**: Protected operations portal (`ADMIN_PASSWORD`) for viewing incoming orders, updating order/payment statuses, editing menu prices, availability, image paths, and takeaway/delivery fee settings.
- **Reservations (`/reservations`)**: Validated table reservation request form (`POST /api/reservations`) plus WhatsApp & Call buttons.
- **Contact (`/contact`)**: General Enquiry form (`POST /api/enquiries`), WhatsApp & Call buttons, and Google Maps directions.
- **Gallery (`/gallery`) & About (`/about`)**: Verified meal photography and restaurant hours/services.

## Local Development & Production Build
```bash
npm install
npm run dev
```

```bash
npm run lint
npm run build
npm start
```

## Configuration Guides
- **Brevo Emails:** See [BREVO_SETUP.md](./BREVO_SETUP.md) and [`.env.example`](./.env.example).
- **Future Paystack Gateway:** See [PAYSTACK_PREP.md](./PAYSTACK_PREP.md).
- **Owner Admin Access:** Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in `.env.local`.
