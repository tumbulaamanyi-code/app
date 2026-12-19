"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Login failed"); return; }
      window.dispatchEvent(new Event("auth-updated"));
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function fill(emailV: string, passV: string) {
    setEmail(emailV);
    setPassword(passV);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        <div className="max-w-md">
          <h1 className="text-3xl font-bold text-zinc-900">Welcome back</h1>
          <p className="mt-2 text-zinc-600">Log in to manage your account, shop, or moderate the marketplace.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {error && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">{error}</div>}
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-teal-700 px-4 py-2.5 font-medium text-white hover:bg-teal-800 disabled:opacity-60">
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="mt-6 text-sm text-zinc-600">
            Don&apos;t have an account? <Link href="/register" className="text-teal-700 font-medium hover:underline">Sign up</Link>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="font-semibold text-zinc-900">Demo accounts</h2>
          <p className="text-sm text-zinc-600 mt-1">Use any of these to explore the roles (passwords shown).</p>
          <div className="mt-4 space-y-3">
            {[
              { role: "Super Admin", email: "admin@store.com", pass: "admin123", desc: "Manage all users, products, and orders." },
              { role: "Seller", email: "seller@store.com", pass: "seller123", desc: "List products and manage your orders." },
              { role: "Buyer", email: "buyer@store.com", pass: "buyer123", desc: "Browse, add to cart, and place orders." },
              { role: "Blocker", email: "blocker@store.com", pass: "blocker123", desc: "Moderate by blocking users or products." },
            ].map((d) => (
              <button key={d.email} type="button" onClick={() => fill(d.email, d.pass)} className="w-full text-left rounded-lg border border-zinc-200 p-4 hover:bg-zinc-50 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-zinc-900">{d.role}</span>
                  <span className="text-xs text-teal-700">Click to fill</span>
                </div>
                <div className="text-sm text-zinc-600 mt-1">{d.email} / {d.pass}</div>
                <div className="text-xs text-zinc-500 mt-1">{d.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
