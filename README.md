# PixQR

Designer QR code studio built with **React**, **Vite**, **Supabase**, and **Vercel**.

Live at [pixqr.vercel.app](https://pixqr.vercel.app).

## Features

- **Multi-Type Payloads**: URL, Text, Wi-Fi, Contact (vCard 3.0), and Email.
- **Custom Vector SVG Renderer**: `Liquid`, `Rounded`, `Dots`, `Classy`, `Diamond`, and `Classic` modules, custom corner eye outer/inner shapes, linear/radial gradients, and transparent backgrounds.
- **Center Logo & Decorative Frames**: Upload custom logos (`PNG`, `SVG`, `JPG`, `WebP`), pick icons/emojis, or render monograms with automatic center cutouts and error-correction guidance.
- **Supabase Cloud Library & Dynamic Links**: Save QR designs to Postgres (`qr_codes`), generate `/s/<slug>` shareable short links, and track scan counts (`qr_scans`).
- **High-Res Export**: Download clean vector `.svg`, raster `.png` (`512px`–`4096px`), or copy directly to clipboard.

## Local Setup

1. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
2. Install dependencies and run the dev server:

```bash
npm install
npm run dev
```
