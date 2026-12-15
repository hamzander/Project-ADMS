"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CustomerSelect from "./CustomerSelect";
import { cx } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function Navbar() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const link = (href: string, label: string, active: boolean) => (
    <Link href={href} className={cx("rounded-md px-3 py-1.5 text-sm", active ? "bg-zinc-800 text-amber-300" : "text-zinc-300 hover:text-white")}>
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-display text-xl tracking-wide text-amber-400">Marquee</Link>

        <div className="flex rounded-lg border border-zinc-800 p-0.5" role="group" aria-label="View mode">
          <Link href="/" className={cx("rounded-md px-3 py-1 text-sm", !isAdmin ? "bg-amber-500 font-medium text-zinc-950" : "text-zinc-300 hover:text-white")}>
            Customer Portal
          </Link>
          <Link href="/admin" className={cx("rounded-md px-3 py-1 text-sm", isAdmin ? "bg-red-600 font-medium text-white" : "text-zinc-300 hover:text-white")}>
            Admin Dashboard
          </Link>
        </div>

        {!isAdmin && (
          <nav className="flex gap-1">
            {link("/", "Movies", pathname === "/" || pathname.startsWith("/book"))}
            {link("/my-bookings", "My bookings", pathname.startsWith("/my-bookings"))}
          </nav>
        )}

        {!isAdmin && <div className="ml-auto"><CustomerSelect compact /></div>}
      </div>
      {!isSupabaseConfigured && (
        <div className="bg-red-950 px-4 py-2 text-center text-sm text-red-200">
          Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
        </div>
      )}
    </header>
  );
}
