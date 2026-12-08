# Event Booking App

## Setup

1. Create a PostgreSQL database and set `DATABASE_URL` in `.env` (see `.env.example`).
2. Install dependencies with `npm install`.
3. Generate Prisma Client and apply the schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Start the Next.js app with `npm run dev`.

The app includes event listing/creation, signup/signin, and Prisma-backed API routes. Passwords are hashed with bcryptjs. The starter schema stores users and the events they create.
