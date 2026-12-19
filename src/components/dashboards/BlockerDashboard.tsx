"use client";

import { useEffect, useState } from "react";
import type { Me } from "@/app/dashboard/page";

type User = { id: string; name: string; email: string; role: string; blocked: boolean };
type Product = { id: string; name: string; price: number; stock: number; sellerName: string; blocked: boolean };

export function BlockerDashboard({ me }: { me: Me }) {
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tab, setTab] = useState<"users" | "products">("users");
  const [msg, setMsg] = useState("");

  async function load() {
    const [u, p] = await Promise.all([
      fetch("/api/users", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/products?all=1", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setUsers(u.users || []);
    setProducts(p.products || []);
  }
  useEffect(() => { load(); }, []);

  async function toggleUser(id: string, blocked: boolean) {
    setMsg("");
    const res = await fetch(`/api/users/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ blocked }) });
    const d = await res.json();
    if (!res.ok) { setMsg(d.error || "Action failed"); return; }
    load();
  }
  async function toggleProduct(id: string, blocked: boolean) {
    setMsg("");
    const res = await fetch(`/api/products/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ blocked }) });
    const d = await res.json();
    if (!res.ok) { setMsg(d.error || "Action failed"); return; }
    load();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Users</div><div className="mt-1 text-2xl font-bold text-zinc-900">{users.length}</div></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Blocked users</div><div className="mt-1 text-2xl font-bold text-red-700">{users.filter((u) => u.blocked).length}</div></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Products</div><div className="mt-1 text-2xl font-bold text-zinc-900">{products.length}</div></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Blocked products</div><div className="mt-1 text-2xl font-bold text-red-700">{products.filter((p) => p.blocked).length}</div></div>
      </div>

      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
        <span className="font-medium">Blocker role:</span> You can block or unblock users and products to moderate the marketplace. You cannot block super admins or other blockers.
      </div>

      {msg && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{msg}</div>}

      <div className="flex gap-2 border-b border-zinc-200">
        {[
          { key: "users" as const, label: `Users (${users.length})` },
          { key: "products" as const, label: `Products (${products.length})` },
        ].map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${tab === t.key ? "border-teal-700 text-teal-800" : "border-transparent text-zinc-600 hover:text-zinc-900"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "users" && (
        <div className="rounded-xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-zinc-600">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900">{u.name}{u.id === me.id ? <span className="ml-2 text-xs text-teal-700">(you)</span> : null}</td>
                  <td className="px-4 py-3 text-zinc-600">{u.email}</td>
                  <td className="px-4 py-3 text-zinc-600 capitalize">{u.role.replace("_", " ")}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${u.blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {u.blocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleUser(u.id, !u.blocked)}
                      disabled={u.id === me.id || u.role === "super_admin" || (me.role === "blocker" && u.role === "blocker")}
                      className="text-xs rounded border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50 disabled:opacity-40"
                    >
                      {u.blocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "products" && (
        <div className="rounded-xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-zinc-600">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Seller</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900">{p.name}</td>
                  <td className="px-4 py-3 text-zinc-600">{p.sellerName}</td>
                  <td className="px-4 py-3 text-zinc-600">${p.price.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${p.blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {p.blocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleProduct(p.id, !p.blocked)} className="text-xs rounded border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50">
                      {p.blocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-zinc-500">No products.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
