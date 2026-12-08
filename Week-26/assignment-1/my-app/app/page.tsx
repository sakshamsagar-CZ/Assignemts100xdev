import Link from "next/link";

export default function Home() {
  return <main className="mx-auto flex min-h-[75vh] max-w-5xl flex-col items-center justify-center px-6 text-center">
    <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-green-700">Next.js App Router</p>
    <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Build fast. Render smart.</h1>
    <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">Explore file-based routing, server-rendered content, and interactive client components in one small application.</p>
    <div className="mt-9 flex flex-wrap justify-center gap-4"><Link className="rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-700" href="/static-page">Explore server page</Link><Link className="rounded-lg border border-slate-300 px-5 py-3 font-semibold hover:bg-white" href="/interactive-page">Try client page</Link></div>
  </main>;
}
