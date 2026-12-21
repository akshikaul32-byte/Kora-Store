# KORA — Contemporary Wardrobe Storefront

Light-aesthetic contemporary fashion e-commerce storefront designed in Bengaluru & Mumbai. Built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion + Lucide React + Radix/shadcn primitives**, ready for zero-config **Vercel** deployment.

## Features
- **Dominant Editorial Campaign Hero** (`~80vh` below nav) with subtle plate crossfade, staggered entrance motion, primary `Shop Now` CTA, and direct `Try AI Stylist` drawer trigger.
- **Interactive Studio Rail ("On the Rail")** with pale ash wooden hanger studio shots, `Front / Back` (and Fabric Spec) toggle, depth-of-field active focus, keyboard/arrow controls, native mobile snap-scroll, and tactile swinging hang-tag color switchers.
- **12 Balanced INR (`₹`) Pieces** (`4 Men · 4 Women · 4 Streetwear`) stored cleanly in `src/data/products.json` with verified fabric GSM, fit notes, and colorway variants.
- **Full Catalog (`/shop`)**: URL-synced category filters, seasonal markdowns (`−18%`), new arrivals, dual-thumb price slider, clean custom sort dropdown, and live `⌘K` search combobox in the header.
- **Product Detail (`/product/:id`)**: Click-to-zoom gallery, `Front/Back` or fabric blueprint view, hang-tag colorway switching, size guide modal, wishlist toggle, and deterministic 6-digit Indian PIN delivery estimator (synced to checkout).
- **Quick View Modal & Slide-Over Cart Drawer**: Free shipping progress (`₹2,999`), quantity steppers, and undoable removal toasts.
- **Unified KORA Concierge Drawer**:
  - **AI Stylist**: Hybrid smoothed TF-IDF + structured INR budget/discount/category/occasion ranking with human-readable match reasons.
  - **24h Support**: Word-boundary-hardened intent matcher with live order code tracking (`KORA-2026-1001`) and inline Indian PIN checks.
- **Guest Checkout (`/checkout`)**: Single PIN code field, inline validation, simulated UPI / Card / COD preview checkout, and order confirmation.
- **My Orders (`/my-orders`)**: `localStorage`-persisted order history synced live with Store Admin + order-code lookup.
- **Store Admin Console (`/admin`)**: Client-side preview passcode gate (`kora2026` — copy/fill helper included), KPI cards, lazy-loaded **Recharts** revenue chart, status filtering, search, Order Detail slide-over with fulfillment workflow, cancel confirmation, catalog inventory table, and demo reset.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## Deploy to Vercel
1. Push this directory to GitHub (or upload via Vercel CLI / dashboard).
2. Vercel auto-detects **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
3. `vercel.json` is pre-configured with SPA rewrites and security headers.

*Optional:* Set `VITE_ADMIN_PASSCODE_HASH` (SHA-256 hex) in Vercel Environment Variables to customize the preview admin passcode. Note that client-side auth in a frontend-only SPA is for demo/preview use only, not production server security.
