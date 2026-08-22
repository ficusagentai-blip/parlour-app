"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAdmin } from "@/lib/auth";

const navItems = [
  { href: "/admin", label: "Bookings" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/staff", label: "Staff" },
  { href: "/admin/hours", label: "Hours" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";
  if (isLoginPage) return <>{children}</>;
  return (
    <div className="min-h-screen">
      <header className="border-b border-line px-6 md:px-12 py-6 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest2 text-muted mb-1">Admin</p>
          <h1 className="font-serif text-2xl italic">Studio dashboard</h1>
        </div>
        <button
          onClick={() => signOutAdmin()}
          className="text-xs uppercase tracking-widest2 border-b border-ink pb-1 hover:opacity-60 transition-opacity"
        >
          Sign out
        </button>
      </header>
      <nav className="flex gap-6 px-6 md:px-12 border-b border-line overflow-x-auto">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`text-xs uppercase tracking-widest2 py-4 border-b-2 whitespace-nowrap transition-colors ${
                active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div>{children}</div>
    </div>
  );
}