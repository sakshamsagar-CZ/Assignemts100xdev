"use client";
import { useState } from "react";

export default function InteractivePage() {
  const [count, setCount] = useState(0);
  return <main className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-6 text-center"><p className="text-sm font-semibold uppercase tracking-widest text-green-700">Client component</p><h1 className="mt-3 text-4xl font-bold">Interactive rendering</h1><p className="mt-5 text-slate-600">This page uses React state in the browser.</p><div className="my-8 text-6xl font-bold tabular-nums">{count}</div><button onClick={() => setCount(value => value + 1)} className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800">Increment count</button><button onClick={() => setCount(0)} className="mt-3 text-sm text-slate-500 underline">Reset</button></main>;
}
