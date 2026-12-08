import Link from "next/link";
import type { ReactNode } from "react";

export const Navbar = () => (
  <header className="w-full bg-slate-950 text-white shadow-lg">
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
      <Link href="/" className="text-xl font-bold tracking-wide">Welcome</Link>
      <div className="flex items-center gap-7 text-sm font-medium">
        <NavLink href="/">Home</NavLink>
        <NavLink href="/static-page">Server Page</NavLink>
        <NavLink href="/interactive-page">Client Page</NavLink>
      </div>
    </nav>
  </header>
);

const NavLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="hover:text-green-400 transition duration-300">{children}</Link>
);
