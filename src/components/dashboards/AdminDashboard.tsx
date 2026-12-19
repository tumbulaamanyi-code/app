"use client";

import { useEffect, useState } from "react";
import type { Me } from "@/app/dashboard/page";

type User = { id: string; name: string; email: string; role: string; blocked: boolean; createdAt: string };
type Product = { id: string; name: string; price: number; stock: number; sellerName: string; blocked: boolean };
type Order = { id: string; buyerName: string; total: number; status: string; createdAt: string; items: { name: string; quantity: number; price: number }[] };

const roles = ["super_admin", "seller", "buyer", "blocker"] as const;

export function AdminDashboard({ me }: { me: Me }) {
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<"users" | "products" | "orders">("users");
  const [msg, setMsg] = useState("");
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "buyer" });

  async function load() {
    const [u, p, o] = await Promise.all([
      fetch("/api/users", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/products?all=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/orders", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setUsers(u.users || []);
    setProducts(p.products || []);
    setOrders(o.orders || []);
  }

  useEffect(() => { load(); }, []);

  async function patchUser(id: string, body: Record<string, unknown>) {
    setMsg("");
    const res = await fetch(`/api/users/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json();
    if (!res.ok) { setMsg(d.error || "Action failed"); return; }
    load();
  }
  async function deleteUser(id: string) {
    if (!confirm("Delete this user?")) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) { setMsg(d.error || "Delete failed"); return; }
    load();
  }
  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newUser) });
    const d = await res.json();
    if (!res.ok) { setMsg(d.error || "Create failed"); return; }
    setNewUser({ name: "", email: "", password: "", role: "buyer" });
    setMsg("User created.");
    load();
  }
  async function toggleProductBlock(id: string, blocked: boolean) {
    await fetch(`/api/products/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ blocked }) });
    load();
  }
  async function deleteProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    load();
  }
  async function updateOrder(id: string, status: string) {
    await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    load();
  }

  const tabs = [
    { key: "users" as const, label: `Users (${users.length})` },
    { key: "products" as const, label: `Products (${products.length})` },
    { key: "orders" as const, label: `Orders (${orders.length})` },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total users", value: users.length },
          { label: "Products", value: products.length },
          { label: "Orders", value: orders.length },
          { label: "Blocked users", value: users.filter((u) => u.blocked).length },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="text-sm text-zinc-500">{s.label}</div>
            <div className="mt-1 text-2xl font-bold text-zinc-900">{s.value}</div>
          </div>
        ))}
      </div>

      {msg && <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{msg}</div>}

      <div className="flex gap-2 border-b border-zinc-200">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${tab === t.key ? "border-teal-700 text-teal-800" : "border-transparent text-zinc-600 hover:text-zinc-900"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "users" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <h3 className="font-semibold text-zinc-900 mb-4">Create user (any role)</h3>
            <form onSubmit={createUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input required placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
              <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
              <input required minLength={6} placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm bg-white">
                {roles.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">Create user</button>
            </form>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-left text-zinc-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium text-zinc-900">{u.name}{u.id === me.id ? <span className="ml-2 text-xs text-teal-700">(you)</span> : null}</td>
                    <td className="px-4 py-3 text-zinc-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <select value={u.role} onChange={(e) => patchUser(u.id, { role: e.target.value })} disabled={u.id === me.id} className="rounded border border-zinc-300 px-2 py-1 bg-white text-xs">
                        {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${u.blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {u.blocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => patchUser(u.id, { blocked: !u.blocked })} disabled={u.id === me.id} className="text-xs rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-50 disabled:opacity-40">
                          {u.blocked ? "Unblock" : "Block"}
                        </button>
                        <button onClick={() => deleteUser(u.id)} disabled={u.id === me.id} className="text-xs rounded border border-red-200 text-red-700 px-2 py-1 hover:bg-red-50 disabled:opacity-40">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-zinc-900">{p.name}</td>
                  <td className="px-4 py-3 text-zinc-600">{p.sellerName}</td>
                  <td className="px-4 py-3 text-zinc-600">${p.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-zinc-600">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${p.blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {p.blocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => toggleProductBlock(p.id, !p.blocked)} className="text-xs rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-50">
                        {p.blocked ? "Unblock" : "Block"}
                      </button>
                      <button onClick={() => deleteProduct(p.id)} className="text-xs rounded border border-red-200 text-red-700 px-2 py-1 hover:bg-red-50">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-zinc-500">No products yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 && <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-500">No orders yet.</div>}
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-zinc-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-zinc-900">Order #{o.id.slice(0, 8)} <span className="text-zinc-500 font-normal">by {o.buyerName}</span></div>
                  <div className="text-xs text-zinc-500 mt-1">{new Date(o.createdAt).toLocaleString()} · {o.items.length} item(s)</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-zinc-900">${o.total.toFixed(2)}</span>
                  <select value={o.status} onChange={(e) => updateOrder(o.id, e.target.value)} className="rounded border border-zinc-300 px-2 py-1.5 text-sm bg-white">
                    {["pending","paid","shipped","cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-3 text-sm text-zinc-600">
                {o.items.map((i, idx) => <span key={idx}>{idx > 0 ? ", " : ""}{i.name} x{i.quantity}</span>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
