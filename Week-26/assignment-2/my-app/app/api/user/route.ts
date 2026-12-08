import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prismadb';

function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function GET() {
  try { const users = await prisma.user.findMany({ select: { id: true, username: true, email: true } }); return NextResponse.json(users); }
  catch { return NextResponse.json({ error: 'Unable to fetch users' }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try { const body = await req.json(); const { username, email, password } = body;
    if (![username, email, password].every(value => typeof value === 'string' && value.trim())) return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    const existing = await prisma.user.findUnique({ where: { email } }); if (existing) return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    const user = await prisma.user.create({ data: { username: username.trim(), email: email.trim().toLowerCase(), password: hashPassword(password) }, select: { id: true, username: true, email: true } });
    return NextResponse.json(user, { status: 201 });
  } catch { return NextResponse.json({ error: 'Signup failed' }, { status: 500 }); }
}

export async function PUT(req: NextRequest) {
  try { const body = await req.json(); const { email, password } = body; if (!email || !password) return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } }); if (!user || !verifyPassword(password, user.password)) return NextResponse.json({ error: 'User not found' }, { status: 401 });
    return NextResponse.json({ id: user.id, username: user.username, email: user.email });
  } catch { return NextResponse.json({ error: 'Signin failed' }, { status: 500 }); }
}
