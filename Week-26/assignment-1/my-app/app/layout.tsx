import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = { title: "Next.js Rendering Demo", description: "Explore routing and rendering in Next.js" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body className="min-h-screen bg-slate-50 text-slate-900"><Navbar />{children}</body></html>;
}
