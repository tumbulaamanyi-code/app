"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Me } from "@/app/dashboard/page";

type Order = { id: string; total: number; status: string; createdAt: string; items: { name: string; quantity: number; price: number }[] };

export function BuyerDashboard({ me }: { me: Me }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/orders", { cache: "no-store" });
    const d = await res.json();
    setOrders(d.orders || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function cancel(id: string) {
    if (!confirm("Cancel this order?")) return;
    await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled" }) });
    load();
  }

  const totalSpent = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">My orders</div><div className="mt-1 text-2xl font-bold text-zinc-900">{orders.length}</div></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Pending</div><div className="mt-1 text-2xl font-bold text-zinc-900">{orders.filter((o) => o.status === "pending").length}</div></div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4"><div className="text-sm text-zinc-500">Total spent</div><div className="mt-1 text-2xl font-bold text-zinc-900">${totalSpent.toFixed(2)}</div></div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-semibold text-zinc-900">Order history</h2>
          <Link href="/" className="text-sm font-medium text-teal-700 hover:underline">Continue shopping</Link>
        </div>

        {loading ? (
          <div className="text-zinc-600">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <p className="text-lg font-medium text-zinc-800">No orders yet</p>
            <p className="text-zinc-600 mt-1">When you place an order, it will show up here.</p>
            <Link href="/" className="inline-block mt-4 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800">Start shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-zinc-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-medium text-zinc-900">Order #{o.id.slice(0, 8)}</div>
                    <div className="text-xs text-zinc-500 mt-1">{new Date(o.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                      o.status === "pending" ? "bg-amber-100 text-amber-800" :
                      o.status === "paid" ? "bg-blue-100 text-blue-800" :
                      o.status === "shipped" ? "bg-emerald-100 text-emerald-800" :
                      "bg-zinc-100 text-zinc-700"
                    }`}>{o.status}</span>
                    <span className="font-semibold text-zinc-900">${o.total.toFixed(2)}</span>
                  </div>
                </div>
                <div className="mt-4 divide-y divide-zinc-100">
                  {o.items.map((i, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between text-sm">
                      <span className="text-zinc-700">{i.name} <span className="text-zinc-500">x{i.quantity}</span></span>
                      <span className="text-zinc-600">${(i.price * i.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                {o.status === "pending" && (
                  <div className="mt-4 pt-3 border-t border-zinc-100">
                    <button onClick={() => cancel(o.id)} className="text-sm text-red-600 hover:underline">Cancel order</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl bg-teal-50 border border-teal-100 p-5 text-sm text-teal-900">
        <span className="font-medium">Signed in as:</span> {me.name} ({me.email}) · Role: Buyer
      </div>
    </div>
  );
}
