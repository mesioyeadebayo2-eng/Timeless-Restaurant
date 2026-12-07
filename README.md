# TIMELESS RESTAURANT — Website Prototype

Official web presence for **TIMELESS RESTAURANT** in Monyashau Community, Jagun Onilo, Osogbo, Osun State, Nigeria.

## Pages & Features
- **Home (`/`)**: Editorial hero, service ticker, featured menu carousel, restaurant introduction, curated food gallery strip, quick-view menu highlights, opening hours, and embedded Google Maps directions.
- **Menu (`/menu`)**: Sticky category navigation bar with active-category scroll tracking, live dish search, and verified Naira (`₦`) pricing.
- **Gallery (`/gallery`)**: Filterable food photography showcase with accessible keyboard lightbox.
- **About (`/about`)**: Verified dining options (Dine-in, Takeaway, Local Delivery in Osogbo), opening hours, and location summary.
- **Reservations (`/reservations`)**: Validated reservation request form wired to `POST /api/reservations` (clearly noting requests await restaurant confirmation).
- **Contact (`/contact`)**: Validated customer enquiry form wired to `POST /api/enquiries`, Google Maps embed, phone, WhatsApp, and social link slots.

## Development & Verification
```bash
npm install
npm run dev
```

Production check:
```bash
npm run lint
npm run build
npm start
```

## Brevo Email Configuration
See [BREVO_SETUP.md](./BREVO_SETUP.md) and [`.env.example`](./.env.example) for step-by-step instructions to connect a Brevo account and enable live email notifications & customer confirmations.

## Updating Social Media Handles
Placeholder social buttons are configured in `src/data/restaurant.ts` under `RESTAURANT.socialLinks`. Replace `href: null` with the client's verified profile URLs and set `isPlaceholder: false`.
