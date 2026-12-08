"use client";
import { useEffect, useState } from "react";
type EventItem = { id: number; title: string; description: string; date: string; location: string };

export default function EventList() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { let active = true; fetch('/api/event').then(async response => { if (response.ok === false) throw new Error('Unable to load events'); return response.json(); }).then(data => { if (active) setEvents(Array.isArray(data) ? data : []); }).catch(err => { if (active) setError(err.message || 'Unable to load events'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  if (loading) return <p role="status">Loading events...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!events.length) return <p>No events available yet.</p>;
  return <div className="space-y-4">{events.map(event => <article key={event.id} className="p-4 border rounded-lg"><h2 className="text-xl font-semibold">{event.title}</h2><p className="mt-2 text-gray-600">{event.description}</p><p className="mt-2 text-sm">{String(event.date).slice(0, 10)}</p><p className="mt-1">📍 {event.location}</p></article>)}</div>;
}
