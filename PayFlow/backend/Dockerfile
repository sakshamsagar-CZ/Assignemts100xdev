FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
COPY prisma.config.ts ./
COPY src ./src
RUN DATABASE_URL="postgresql://payflow:payflow_local_only@db:5432/payflow_db?schema=public" npm run db:generate

ENV NODE_ENV=production
EXPOSE 5000

CMD ["npm", "start"]
