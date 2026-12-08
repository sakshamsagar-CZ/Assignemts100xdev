import { randomBytes, scryptSync } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prismadb';

export async function GET() {
  try { const events = await prisma.event.findMany({ orderBy: { date: 'asc' } }); return NextResponse.json(events); }
  catch { return NextResponse.json({ error: 'Unable to fetch events' }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try { const body = await req.json(); const { title, description, date, location } = body;
    if (![title, description, date, location].every(value => typeof value === 'string' && value.trim())) return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    const parsedDate = new Date(date); if (Number.isNaN(parsedDate.getTime())) return NextResponse.json({ error: 'Invalid event date' }, { status: 400 });
    let creator = await prisma.user.findFirst({ orderBy: { id: 'asc' } });
    if (!creator) { const salt = randomBytes(16).toString('hex'); const password = `${salt}:${scryptSync(randomBytes(32).toString('hex'), salt, 64).toString('hex')}`; creator = await prisma.user.create({ data: { username: 'event-organizer', email: 'organizer@example.local', password } }); }
    const event = await prisma.event.create({ data: { title: title.trim(), description: description.trim(), date: parsedDate, location: location.trim(), createdById: creator.id } });
    return NextResponse.json(event, { status: 201 });
  } catch { return NextResponse.json({ error: 'Unable to create event' }, { status: 500 }); }
}
