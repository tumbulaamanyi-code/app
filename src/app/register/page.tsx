"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password, role }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Registration failed"); return; }
      window.dispatchEvent(new Event("auth-updated"));
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-zinc-900">Create your account</h1>
        <p className="mt-2 text-zinc-600">Join as a buyer or a seller. Admin and blocker accounts are created by a super admin.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {error && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" placeholder="Jane Doe" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full rounded-lg border border-zinc-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" placeholder="At least 6 characters" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">I want to</label>
            <div className="grid grid-cols-2 gap-3">
              {(["buyer", "seller"] as const).map((r) => (
                <button key={r} type="button" onClick={() => setRole(r)} className={`rounded-lg border px-4 py-3 text-sm font-medium text-left ${role === r ? "border-teal-600 bg-teal-50 text-teal-800 ring-1 ring-teal-600" : "border-zinc-300 text-zinc-700 hover:bg-zinc-50"}`}>
                  <div className="font-semibold capitalize">{r === "buyer" ? "Buy products" : "Sell products"}</div>
                  <div className="text-xs mt-1 opacity-80">{r === "buyer" ? "Shop and place orders" : "List and manage products"}</div>
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-teal-700 px-4 py-2.5 font-medium text-white hover:bg-teal-800 disabled:opacity-60">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-zinc-600">
          Already have an account? <Link href="/login" className="text-teal-700 font-medium hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
