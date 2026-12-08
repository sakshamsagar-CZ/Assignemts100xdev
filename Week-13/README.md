# Personal Learning Platform API

## Database setup

Create a PostgreSQL database and run `src/db/schema.sql`. Configure `DATABASE_URL` in `.env` (see `.env.example`). The schema includes users, courses, problems, submissions and per-course progress.

## Run

```bash
npm install
npm run dev
```

The API defaults to port 3000.

- `POST /submit` with `{ "user_id": 1, "problem_id": 1 }` records a submission and recalculates progress inside a transaction.
- `GET /progress?user_id=1` returns each course and its completion percentage.
- `GET /health` is a health check.

The submission key is unique per user/problem, so repeated submissions do not inflate progress.
