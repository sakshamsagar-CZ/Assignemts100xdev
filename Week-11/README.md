# Payments — Wallet and Transfers

## Run locally

1. Start MongoDB as a replica set (MongoDB transactions require replica-set support).
2. Copy `backend/.env.example` to `backend/.env`, set `MONGODB_URI` and a strong `JWT_SECRET`.
3. In `backend`, run `npm install && npm run dev`.
4. In `frontend`, run `npm install && npm run dev`. Set `VITE_API_URL` if the API is not at `http://localhost:3000/api/v1`.

## API

- `POST /api/v1/user/signup`, `POST /api/v1/user/signin`
- `PUT /api/v1/user` (authenticated profile update), `GET /api/v1/user/bulk?filter=...`
- `GET /api/v1/account/balance`, `POST /api/v1/account/transfer`

Signup creates a user and a randomly funded account. Transfers use a MongoDB session transaction so the sender debit and receiver credit commit or roll back together.
