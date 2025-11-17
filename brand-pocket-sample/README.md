# BRAND POCKET — Sample Frontend (Vite/React) + Example Node Server

This ZIP contains a minimal working sample for the *BRAND POCKET* EC site:
- Frontend: Vite + React (in `frontend/`)
- Server: Node + Express example (in project root: `server.js`)

**What this package provides**
- Single-page React app with: Cover, Product list, Admin (localStorage), Cart, Checkout buttons.
- `/api/create-checkout-session` endpoint (Stripe Checkout) — requires Stripe secret key.
- `/api/create-paypay-qr` endpoint (returns a placeholder QR image as a data URL). This is a *test placeholder* and **not** a production PayPay integration.

## Requirements
- Node.js (>=16 recommended)
- npm

## Environment variables
Create a `.env` (or export env) with these keys for the server:
```
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_SUCCESS_URL=http://localhost:5173/success
STRIPE_CANCEL_URL=http://localhost:5173/
```
PayPay credentials are not required for this sample because `/api/create-paypay-qr` returns a placeholder image. If you implement PayPay later, add PayPay environment variables as needed.

## How to run (development)
1. Install dependencies:
   ```bash
   npm install
   cd frontend
   npm install
   cd ..
   ```
2. Start frontend dev server (Vite):
   ```bash
   cd frontend
   npm run dev
   ```
   Vite will run on `http://localhost:5173` by default.
3. Start the API server (in a separate terminal):
   ```bash
   node server.js
   ```
   Server listens on port 3000 by default.

## Notes
- Stripe Checkout will work only when `STRIPE_SECRET_KEY` is set (test keys are fine for testing).
- This sample uses `localStorage` as a simple product store in the admin panel. For production, migrate to a database (SQLite/Postgres/Firebase).
- PayPay integration is complex and requires merchant onboarding and signed API requests; this sample includes only a placeholder QR flow for demonstration.

## Files of interest
- `frontend/src/App.jsx` — main React app
- `frontend/src/main.jsx` — React entry
- `server.js` — Node/Express server with Stripe & PayPay placeholder endpoints
- `.env.example` — environment variable examples

Enjoy — if you want, I can:
- Implement real PayPay integration (requires your PayPay credentials),
- Replace `localStorage` with a simple SQLite backend,
- Deploy to Vercel/Heroku/AWS with step-by-step instructions.
