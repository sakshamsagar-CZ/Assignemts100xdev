"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AddEvent() {
  const router = useRouter();
  const [form, setForm] = useState({ title: "", description: "", date: "", location: "" });
  const [loading, setLoading] = useState(false);
  const update = (field: keyof typeof form) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(current => ({ ...current, [field]: event.target.value }));
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (Object.values(form).some(value => !value.trim())) { window.alert('Please fill in all fields.'); return; } setLoading(true); try { const response = await fetch('/api/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }); if (!response.ok) throw new Error('Could not add event'); router.push('/'); router.refresh(); } catch { window.alert('Unable to add event. Please try again.'); } finally { setLoading(false); } }
  return <section className="mx-auto max-w-xl p-6"><h1 className="mb-6 text-3xl font-bold">Add Event</h1><form role="form" onSubmit={submit} className="space-y-4"><label className="block">Title<input aria-label="Title" value={form.title} onChange={update('title')} className="mt-1 w-full rounded border p-2" /></label><label className="block">Description<textarea aria-label="Description" value={form.description} onChange={update('description')} className="mt-1 w-full rounded border p-2" /></label><label className="block">Date &amp; Time<input aria-label="Date & time" type="datetime-local" value={form.date} onChange={update('date')} className="mt-1 w-full rounded border p-2" /></label><label className="block">Location<input aria-label="Location" value={form.location} onChange={update('location')} className="mt-1 w-full rounded border p-2" /></label><button disabled={loading} className="rounded bg-purple-700 px-5 py-2 font-semibold text-white disabled:opacity-60">{loading ? 'Adding...' : 'Add Event'}</button></form></section>;
}
