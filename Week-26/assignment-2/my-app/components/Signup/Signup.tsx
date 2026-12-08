"use client";
import { useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export function Signup() {
  const router = useRouter(); const [form, setForm] = useState({ username: "", email: "", password: "" }); const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const onChange = (event: ChangeEvent<HTMLInputElement>) => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  async function submit(event: FormEvent) { event.preventDefault(); setError(''); setLoading(true); try { const response = await axios.post('/api/user', form); if (response.data?.error) { setError(response.data.error); return; } router.push('/'); } catch { setError('Signup failed. Try again.'); } finally { setLoading(false); } }
  return <main className="mx-auto max-w-md p-8"><h1 className="mb-6 text-3xl font-bold">Sign Up</h1><form onSubmit={submit} className="space-y-4"><LabelledInput label="Username" placeholder="Choose a username" name="username" onChange={onChange} /><LabelledInput label="Email" placeholder="you@example.com" name="email" type="email" onChange={onChange} /><LabelledInput label="Password" placeholder="Create a password" name="password" type="password" onChange={onChange} />{error && <p role="alert" className="text-red-600">{error}</p>}<button disabled={loading} className="w-full rounded bg-purple-700 p-3 text-white">{loading ? 'Signing up...' : 'Sign Up'}</button></form></main>;
}
function LabelledInput({ label, placeholder, type = 'text', name, onChange }: LabelledInputType) { return <label className="block">{label}<input aria-label={label} name={name} type={type} placeholder={placeholder} onChange={onChange} className="mt-1 w-full rounded border p-2" /></label>; }
interface LabelledInputType { label: string; placeholder: string; name: string; type?: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }
