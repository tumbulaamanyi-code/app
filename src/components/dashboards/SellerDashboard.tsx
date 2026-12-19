"use client";

import { useEffect, useState } from "react";
import type { Me } from "@/app/dashboard/page";

type Product = { id: string; name: string; description: string; price: number; stock: number; image: string; blocked: boolean };
type Order = { id: string; buyerName: string; total: number; status: string; createdAt: string; items: { name: string; quantity: number; price: number; sellerId: string }[] };

const emptyForm = { name: "", description: "", price: "", stock: "", image: "" };

export function SellerDashboard({ me }: { me: Me }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const [p, o] = await Promise.all([
      fetch("/api/products?all=1", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/orders", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setProducts(p.products || []);
    setOrders(o.orders || []);
  }
  useEffect(() => { load(); }, []);

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setMsg(""); setSaving(true);
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, description: form.description, price: Number(form.price), stock: Number(form.stock || 0), image: form.image || undefined }),
    });
    const d = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(d.error || "Failed to create product"); return; }
    setForm(emptyForm);
    setMsg("Product created.");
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

  const myRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.items.filter((i) => i.sellerId === me.id).reduce((s, i) => s + i.price * i.quantity, 0), 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">My products</div><div className="mt-1 text-2xl font-bold text-zinc-900">{products.length}</div></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Orders (with my items)</div><div className="mt-1 text-2xl font-bold text-zinc-900">{orders.length}</div></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Revenue (excl. cancelled)</div><div className="mt-1 text-2xl font-bold text-zinc-900">${myRevenue.toFixed(2)}</div></div>
      </div>

      {msg && <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">{msg}</div>}

      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="font-semibold text-zinc-900 mb-4">Add a new product</h2>
        <form onSubmit={createProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Product name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" placeholder="e.g. Leather Wallet" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Price (USD) *</label>
            <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" placeholder="29.99" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Stock</label>
            <input type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" placeholder="10" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Image URL (optional)</label>
            <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" placeholder="https://..." />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" rows={3} placeholder="Describe your product..." />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={saving} className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60">
              {saving ? "Saving..." : "Add product"}
            </button>
          </div>
        </form>
      </div>

      <div>
        <h2 className="font-semibold text-zinc-900 mb-4">My products</h2>
        <div className="rounded-xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-zinc-600">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-900">{p.name}</div>
                    <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{p.description}</div>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">${p.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-zinc-600">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${p.blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {p.blocked ? "Blocked by moderator" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteProduct(p.id)} className="text-xs rounded border border-red-200 text-red-700 px-2 py-1 hover:bg-red-50">Delete</button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-zinc-500">No products yet. Add your first product above.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="font-semibold text-zinc-900 mb-4">Orders for your products</h2>
        <div className="space-y-4">
          {orders.length === 0 && <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-500">No orders yet.</div>}
          {orders.map((o) => {
            const mine = o.items.filter((i) => i.sellerId === me.id);
            const myTotal = mine.reduce((s, i) => s + i.price * i.quantity, 0);
            return (
              <div key={o.id} className="rounded-xl border border-zinc-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-medium text-zinc-900">Order #{o.id.slice(0, 8)} <span className="text-zinc-500 font-normal">by {o.buyerName}</span></div>
                    <div className="text-xs text-zinc-500 mt-1">{new Date(o.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-zinc-900">${myTotal.toFixed(2)}</span>
                    <select value={o.status} onChange={(e) => updateOrder(o.id, e.target.value)} className="rounded border border-zinc-300 px-2 py-1.5 text-sm bg-white">
                      {["pending","paid","shipped","cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-3 text-sm text-zinc-600">
                  {mine.map((i, idx) => <span key={idx}>{idx > 0 ? ", " : ""}{i.name} x{i.quantity} (${(i.price * i.quantity).toFixed(2)})</span>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
