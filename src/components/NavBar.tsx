"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type Me = {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "seller" | "buyer" | "blocker";
};

function roleLabel(role: Me["role"]) {
  return { super_admin: "Super Admin", seller: "Seller", buyer: "Buyer", blocker: "Blocker" }[role];
}

export function NavBar() {
  const [user, setUser] = useState<Me | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function load() {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    }
  }

  function readCart() {
    try {
      const raw = localStorage.getItem("cart");
      const items = raw ? (JSON.parse(raw) as { quantity: number }[]) : [];
      setCartCount(items.reduce((s, i) => s + (Number(i.quantity) || 0), 0));
    } catch {
      setCartCount(0);
    }
  }

  useEffect(() => {
    load();
    readCart();
    const onCart = () => readCart();
    const onAuth = () => load();
    window.addEventListener("cart-updated", onCart);
    window.addEventListener("auth-updated", onAuth);
    return () => {
      window.removeEventListener("cart-updated", onCart);
      window.removeEventListener("auth-updated", onAuth);
    };
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.dispatchEvent(new Event("auth-updated"));
    router.push("/");
    router.refresh();
  }

  const link = (href: string, label: string) => (
    <Link
      href={href}
      onClick={() => setOpen(false)}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        pathname === href ? "bg-teal-50 text-teal-800" : "text-zinc-700 hover:bg-zinc-100"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white font-bold">M</span>
            <span className="text-lg font-semibold tracking-tight text-zinc-900">MarketHub</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {link("/", "Shop")}
            {link("/cart", `Cart${cartCount > 0 ? ` (${cartCount})` : ""}`)}
            {user && link("/dashboard", "Dashboard")}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <div className="text-right">
                  <div className="text-sm font-medium text-zinc-900">{user.name}</div>
                  <div className="text-xs text-teal-700">{roleLabel(user.role)}</div>
                </div>
                <button onClick={logout} className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="px-3 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-900">Log in</Link>
                <Link href="/register" className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">Sign up</Link>
              </>
            )}
          </div>

          <button className="md:hidden rounded-md border border-zinc-300 p-2 text-zinc-700" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-zinc-100 py-3 flex flex-col gap-1">
            {link("/", "Shop")}
            {link("/cart", `Cart${cartCount > 0 ? ` (${cartCount})` : ""}`)}
            {user && link("/dashboard", "Dashboard")}
            <div className="pt-2 mt-2 border-t border-zinc-100 flex items-center gap-2 px-1">
              {user ? (
                <>
                  <span className="text-sm text-zinc-700 flex-1">{user.name} <span className="text-teal-700">({roleLabel(user.role)})</span></span>
                  <button onClick={logout} className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium">Log out</button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="px-3 py-2 text-sm font-medium text-zinc-700">Log in</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">Sign up</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
