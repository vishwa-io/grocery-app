# FALANA — The Everyday Store

A neighbourhood kirana storefront prototype built with React + Vite.

## Run locally

```bash
npm install
npm run dev
```

## Current prototype features

- Responsive storefront with product categories and search
- Typo-tolerant product search powered by Fuse.js
- Add-to-cart, quantity controls and total calculation
- WhatsApp order-message handoff
- Admin preview for adding, editing, hiding and deleting products
- Three notes areas: general, udhari and shopping/stock reminders

## Important prototype limitations

This first version stores products, cart and notes in the current browser's localStorage. It is **not yet a multi-device live database**, and the admin screen is **not protected by real authentication**. Do not use it for real customer or credit records yet.

Next integration step: connect Supabase for secure admin sign-in, shared product data, image storage and notes. Set the shop's WhatsApp number before live ordering; the current checkout opens WhatsApp's message composer without a recipient number.
