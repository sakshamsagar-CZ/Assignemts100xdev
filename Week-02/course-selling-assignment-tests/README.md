# Course Selling API (assignment test backend)

This implementation uses PostgreSQL, Express, bcrypt and JWT. Set `DATABASE_URL` and `JWT_SECRET` in `.env` using `.env.example`, then run `bun run src/index.ts`. Tables are initialized on startup.

The integration tests in this folder exercise signup/login, role-based course CRUD, lessons, purchases, and ownership checks. Start the API before running the test suite.
