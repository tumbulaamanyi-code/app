"use client";

import { useState } from "react";

type P = { id: string; name: string; price: number; image: string; stock: number };
type CartItem = { productId: string; name: string; price: number; image: string; quantity: number; stock: number };

function getCart(): CartItem[] {
  try { return JSON.parse(localStorage.getItem("cart") || "[]"); } catch { return []; }
}

export function AddToCartButton({ product }: { product: P }) {
  const [msg, setMsg] = useState("");

  function add() {
    const cart = getCart();
    const existing = cart.find((i) => i.productId === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) { setMsg("Max stock reached"); return; }
      existing.quantity += 1;
    } else {
      cart.push({ productId: product.id, name: product.name, price: product.price, image: product.image, quantity: 1, stock: product.stock });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    setMsg("Added to cart!");
    setTimeout(() => setMsg(""), 2000);
  }

  return (
    <div>
      <button onClick={add} disabled={product.stock <= 0} className="rounded-lg bg-teal-700 px-5 py-3 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed">
        Add to cart
      </button>
      {msg && <p className="mt-2 text-sm text-teal-700">{msg}</p>}
    </div>
  );
}
