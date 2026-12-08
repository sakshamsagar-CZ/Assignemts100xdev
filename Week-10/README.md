# ShelfLife — Shared Household Inventory

## Run locally

1. Start MongoDB and copy `backend/.env.example` to `backend/.env`.
2. Set `MONGODB_URI` and a strong `JWT_SECRET`. Configure SMTP variables to enable the daily expiry digest.
3. In `backend`, run `npm install` and `npm run dev` (API defaults to `http://localhost:3000`).
4. In `frontend`, run `npm install` and `npm run dev` (Vite defaults to `http://localhost:5173`). Set `VITE_API_URL` if the API is hosted elsewhere.

## API

- `POST /api/auth/register`, `POST /api/auth/login`
- `POST /api/households`, `POST /api/households/join`, `GET /api/households/me`, `GET /api/households/:id/members`, `POST /api/households/leave`
- `GET/POST /api/items`, `PUT /api/items/:id`, `PATCH /api/items/:id/status`, `DELETE /api/items/:id`
- `GET /api/dashboard/stats`, `/api/dashboard/expiring`, `/api/dashboard/leaderboard`

Authenticated routes require `Authorization: Bearer <token>`. Items are scoped to the signed-in user's household. The daily email digest runs at 08:00 server time when SMTP is configured. Barcode camera scanning requires a browser that implements `BarcodeDetector`; manual barcode lookup uses Open Food Facts.
