"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IconLogout } from "../icons";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/taxonomy", label: "Types & Tags" },
  { href: "/admin/promotions", label: "Promotions" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-nav sticky top-0 z-40 shadow-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/admin" className="font-display text-lg font-semibold text-gold">
          Admin
        </Link>
        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/" className="text-xs text-ivory/70 transition hover:text-gold">
            View site
          </Link>
          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className="icon-btn text-ivory/85! hover:border-gold/60! hover:bg-white/10!"
          >
            <IconLogout size={17} />
          </button>
        </div>
      </div>
      <nav className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap ${pathname === link.href ? "active" : ""}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
