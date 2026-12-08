"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export function Signin() {
  const router = useRouter(); const [form, setForm] = useState({ email: "", password: "" }); const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const onChange = (event: ChangeEvent<HTMLInputElement>) => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  async function submit(event: FormEvent) { event.preventDefault(); setError(''); setLoading(true); try { const response = await axios.put('/api/user', form); if (response.data?.error) { setError(response.data.error); return; } router.push('/'); } catch { setError('Invalid credentials. Try again.'); } finally { setLoading(false); } }
  return <main className="mx-auto max-w-md p-8"><h1 className="mb-6 text-3xl font-bold">Sign In</h1><form onSubmit={submit} className="space-y-4"><LabelledInput label="Email" placeholder="you@example.com" name="email" type="email" onChange={onChange} /><LabelledInput label="Password" placeholder="Your password" name="password" type="password" onChange={onChange} />{error && <p role="alert" className="text-red-600">{error}</p>}<button disabled={loading} className="w-full rounded bg-purple-700 p-3 text-white">{loading ? 'Signing in...' : 'Sign In'}</button></form></main>;
}
function LabelledInput({ label, placeholder, type = 'text', name, onChange }: LabelledInputType) { return <label className="block">{label}<input aria-label={label} name={name} type={type} placeholder={placeholder} onChange={onChange} className="mt-1 w-full rounded border p-2" /></label>; }
interface LabelledInputType { label: string; placeholder: string; name: string; type?: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }
