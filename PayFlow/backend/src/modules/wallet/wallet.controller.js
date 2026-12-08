import { z } from "zod";
import prisma from "../../config/db.js";
import { fundWallet, sendMoney } from "./wallet.service.js";

const amount = z.object({
  amountPaise: z.coerce.number().int().positive().max(100000000),
});

const serialize = (value) =>
  JSON.parse(JSON.stringify(value, (_, item) => (typeof item === "bigint" ? item.toString() : item)));

function parseDateFilter(value, boundary) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;

  if (boundary === "end") {
    date.setUTCDate(date.getUTCDate() + 1);
    return { lt: date };
  }
  return { gte: date };
}

export async function wallet(req, res, next) {
  try {
    const data = await prisma.wallet.findUnique({ where: { userId: req.auth.userId } });
    if (!data) return res.status(404).json({ success: false, message: "Wallet not found" });
    return res.json({ success: true, data: serialize(data) });
  } catch (error) {
    return next(error);
  }
}

export async function walletSummary(req, res, next) {
  try {
    const userWallet = await prisma.wallet.findUnique({
      where: { userId: req.auth.userId },
      select: { id: true },
    });
    if (!userWallet) return res.status(404).json({ success: false, message: "Wallet not found" });

    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6));
    const ownWallet = userWallet.id;
    const [sent, received, topUps, recent] = await Promise.all([
      prisma.transaction.aggregate({
        where: { senderWalletId: ownWallet, status: "SUCCESS", createdAt: { gte: monthStart } },
        _sum: { amountPaise: true },
        _count: { _all: true },
      }),
      prisma.transaction.aggregate({
        where: { receiverWalletId: ownWallet, type: "TRANSFER", status: "SUCCESS", createdAt: { gte: monthStart } },
        _sum: { amountPaise: true },
        _count: { _all: true },
      }),
      prisma.transaction.aggregate({
        where: { receiverWalletId: ownWallet, type: "TOP_UP", status: "SUCCESS", createdAt: { gte: monthStart } },
        _sum: { amountPaise: true },
        _count: { _all: true },
      }),
      prisma.transaction.findMany({
        where: {
          status: "SUCCESS",
          createdAt: { gte: weekStart },
          OR: [{ senderWalletId: ownWallet }, { receiverWalletId: ownWallet }],
        },
        select: { type: true, senderWalletId: true, receiverWalletId: true, amountPaise: true, createdAt: true },
      }),
    ]);

    const byDay = new Map();
    for (const transaction of recent) {
      const day = transaction.createdAt.toISOString().slice(0, 10);
      const current = byDay.get(day) || { sentPaise: 0n, receivedPaise: 0n };
      if (transaction.senderWalletId === ownWallet) current.sentPaise += transaction.amountPaise;
      if (transaction.receiverWalletId === ownWallet && transaction.type === "TRANSFER") {
        current.receivedPaise += transaction.amountPaise;
      }
      byDay.set(day, current);
    }

    const weekly = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(weekStart);
      day.setUTCDate(day.getUTCDate() + index);
      const date = day.toISOString().slice(0, 10);
      const totals = byDay.get(date) || { sentPaise: 0n, receivedPaise: 0n };
      return { date, sentPaise: totals.sentPaise.toString(), receivedPaise: totals.receivedPaise.toString() };
    });

    return res.json({
      success: true,
      data: {
        month: {
          sentPaise: (sent._sum.amountPaise || 0n).toString(),
          sentCount: sent._count._all,
          receivedPaise: (received._sum.amountPaise || 0n).toString(),
          receivedCount: received._count._all,
          topUpsPaise: (topUps._sum.amountPaise || 0n).toString(),
          topUpCount: topUps._count._all,
        },
        weekly,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function lookupRecipient(req, res, next) {
  try {
    const query = String(req.query.q || "").trim();
    if (query.length < 3 || query.length > 254) {
      return res.status(400).json({ success: false, message: "Enter a valid email address or phone number" });
    }

    const recipient = await prisma.user.findFirst({
      where: {
        id: { not: req.auth.userId },
        OR: [
          { email: query.toLowerCase() },
          ...( /^\d{10}$/.test(query) ? [{ phone: query }] : []),
        ],
      },
      select: { id: true, name: true, email: true, wallet: { select: { status: true } } },
    });

    if (!recipient) return res.status(404).json({ success: false, message: "No PayFlow account found for that email or phone" });
    if (recipient.wallet?.status !== "ACTIVE") {
      return res.status(403).json({ success: false, code: "WALLET_NOT_ACTIVE", message: "This recipient cannot receive transfers right now" });
    }

    return res.json({ success: true, data: { id: recipient.id, name: recipient.name, email: recipient.email } });
  } catch (error) {
    return next(error);
  }
}

export async function topup(req, res, next) {
  try {
    const parsed = amount.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "amountPaise must be a positive integer" });
    return res.status(201).json({ success: true, data: serialize(await fundWallet(req.auth.userId, parsed.data.amountPaise)) });
  } catch (error) {
    return next(error);
  }
}

export async function transfer(req, res, next) {
  try {
    if (req.method === "GET") {
      const transaction = await prisma.transaction.findFirst({
        where: {
          id: req.params.id,
          OR: [{ senderWallet: { userId: req.auth.userId } }, { receiverWallet: { userId: req.auth.userId } }],
        },
        include: {
          senderWallet: { include: { user: true } },
          receiverWallet: { include: { user: true } },
          ledgerEntries: true,
        },
      });
      if (!transaction) return res.status(404).json({ success: false, message: "Transaction not found" });
      return res.json({ success: true, data: serialize(transaction) });
    }

    const parsed = z.object({
      recipient: z.string().trim().min(1),
      amountPaise: z.coerce.number().int().positive().max(100000000),
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid recipient or amountPaise" });

    const key = req.get("Idempotency-Key");
    if (!key) return res.status(400).json({ success: false, message: "Idempotency-Key header is required", code: "IDEMPOTENCY_KEY_REQUIRED" });
    return res.status(201).json({ success: true, data: serialize(await sendMoney(req.auth.userId, { ...parsed.data, key })) });
  } catch (error) {
    return next(error);
  }
}

export async function transfers(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const type = String(req.query.type || "").trim().toUpperCase();
    const status = String(req.query.status || "").trim().toUpperCase();
    const query = String(req.query.q || "").trim();
    const from = String(req.query.from || "");
    const to = String(req.query.to || "");

    if (type && !["TOP_UP", "TRANSFER"].includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid transaction type filter" });
    }
    if (status && !["PENDING", "SUCCESS", "FAILED"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid transaction status filter" });
    }
    if (query.length > 100) return res.status(400).json({ success: false, message: "Search query is too long" });

    const fromFilter = parseDateFilter(from, "start");
    const toFilter = parseDateFilter(to, "end");
    if (fromFilter === false || toFilter === false || (from && to && from > to)) {
      return res.status(400).json({ success: false, message: "Use a valid date range" });
    }

    const userWallet = await prisma.wallet.findUnique({ where: { userId: req.auth.userId }, select: { id: true } });
    if (!userWallet) return res.json({ success: true, data: [], page, limit, total: 0, pageCount: 0 });

    const conditions = [{ OR: [{ senderWalletId: userWallet.id }, { receiverWalletId: userWallet.id }] }];
    if (type) conditions.push({ type });
    if (status) conditions.push({ status });
    if (fromFilter || toFilter) conditions.push({ createdAt: { ...(fromFilter || {}), ...(toFilter || {}) } });
    if (query) {
      conditions.push({
        OR: [
          { reference: { contains: query, mode: "insensitive" } },
          { senderWallet: { user: { name: { contains: query, mode: "insensitive" } } } },
          { senderWallet: { user: { email: { contains: query, mode: "insensitive" } } } },
          { receiverWallet: { user: { name: { contains: query, mode: "insensitive" } } } },
          { receiverWallet: { user: { email: { contains: query, mode: "insensitive" } } } },
        ],
      });
    }

    const where = { AND: conditions };
    const [data, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          senderWallet: { include: { user: { select: { name: true, email: true } } } },
          receiverWallet: { include: { user: { select: { name: true, email: true } } } },
        },
      }),
      prisma.transaction.count({ where }),
    ]);

    return res.json({ success: true, data: serialize(data), page, limit, total, pageCount: Math.ceil(total / limit) });
  } catch (error) {
    return next(error);
  }
}

export async function ledger(req, res, next) {
  try {
    const userWallet = await prisma.wallet.findUnique({
      where: { userId: req.auth.userId },
      select: { ledgerAccount: { select: { id: true } } },
    });
    if (!userWallet?.ledgerAccount) return res.json({ success: true, data: [] });

    const data = await prisma.ledgerEntry.findMany({
      where: { accountId: userWallet.ledgerAccount.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { transaction: { select: { reference: true, type: true, status: true, createdAt: true } } },
    });
    return res.json({ success: true, data: serialize(data) });
  } catch (error) {
    return next(error);
  }
}
