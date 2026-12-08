export default function StaticPage() {
  return <main className="mx-auto max-w-4xl px-6 py-20"><p className="text-sm font-semibold uppercase tracking-widest text-green-700">Server component</p><h1 className="mt-3 text-4xl font-bold">Static rendering</h1><p className="mt-6 text-lg leading-8 text-slate-600">Static rendering generates HTML ahead of time, allowing pages to be served quickly from a cache. It is a strong choice for content that does not need to change on every request, improving performance and search engine visibility.</p></main>;
}
