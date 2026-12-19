"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type CartItem = { productId: string; name: string; price: number; image: string; quantity: number; stock: number };

function getCart(): CartItem[] {
  try { return JSON.parse(localStorage.getItem("cart") || "[]"); } catch { return []; }
}
function saveCart(items: CartItem[]) {
  localStorage.setItem("cart", JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => { setItems(getCart()); }, []);

  function update(productId: string, qty: number) {
    const next = items.map((i) => i.productId === productId ? { ...i, quantity: Math.max(1, qty) } : i);
    setItems(next); saveCart(next);
  }
  function remove(productId: string) {
    const next = items.filter((i) => i.productId !== productId);
    setItems(next); saveCart(next);
  }

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  async function checkout() {
    setMsg(null); setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "Checkout failed. Make sure you are logged in as a buyer." });
        return;
      }
      saveCart([]);
      setItems([]);
      setMsg({ type: "ok", text: "Order placed successfully!" });
      setTimeout(() => { router.push("/dashboard"); router.refresh(); }, 800);
    } catch {
      setMsg({ type: "err", text: "Something went wrong." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-zinc-900">Your cart</h1>
      <p className="text-zinc-600 mt-1">Review your items before placing an order.</p>

      {msg && (
        <div className={`mt-6 rounded-lg px-4 py-3 text-sm border ${msg.type === "ok" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-700"}`}>
          {msg.text}
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-lg font-medium text-zinc-800">Your cart is empty</p>
          <p className="text-zinc-600 mt-1">Find something you like in the shop.</p>
          <Link href="/" className="inline-block mt-5 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800">Browse products</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="rounded-xl border border-zinc-200 bg-white p-4 flex gap-4">
                <img src={item.image} alt={item.name} className="h-24 w-24 rounded-lg object-cover bg-zinc-100 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-zinc-900">{item.name}</h3>
                      <p className="text-sm text-zinc-600 mt-0.5">${item.price.toFixed(2)} each</p>
                    </div>
                    <p className="font-semibold text-zinc-900">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <label className="text-sm text-zinc-600">Qty</label>
                    <input type="number" min={1} max={Math.max(1, item.stock)} value={item.quantity} onChange={(e) => update(item.productId, Number(e.target.value))} className="w-20 rounded-md border border-zinc-300 px-2 py-1.5 text-sm" />
                    <button onClick={() => remove(item.productId)} className="text-sm text-red-600 hover:underline ml-auto">Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 h-fit">
            <h2 className="font-semibold text-zinc-900 text-lg">Order summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-600"><span>Items</span><span>{items.reduce((s, i) => s + i.quantity, 0)}</span></div>
              <div className="flex justify-between text-zinc-600"><span>Shipping</span><span className="text-emerald-700">Free</span></div>
              <div className="border-t border-zinc-200 pt-2 mt-2 flex justify-between font-semibold text-zinc-900 text-base"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
            <button onClick={checkout} disabled={loading} className="mt-6 w-full rounded-lg bg-teal-700 px-4 py-3 font-medium text-white hover:bg-teal-800 disabled:opacity-60">
              {loading ? "Placing order..." : "Place order"}
            </button>
            <p className="mt-3 text-xs text-zinc-500 text-center">You must be logged in as a buyer to place an order.</p>
          </div>
        </div>
      )}
    </div>
  );
}
