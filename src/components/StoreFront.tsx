"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  sellerName: string;
};

type CartItem = { productId: string; name: string; price: number; image: string; quantity: number; stock: number };

function getCart(): CartItem[] {
  try {
    const raw = localStorage.getItem("cart");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveCart(items: CartItem[]) {
  localStorage.setItem("cart", JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export function StoreFront({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [q, setQ] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    // refresh client-side
    fetch("/api/products", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d.products) setProducts(d.products); })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return products;
    return products.filter((p) => p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s) || p.sellerName.toLowerCase().includes(s));
  }, [products, q]);

  function addToCart(p: Product) {
    const cart = getCart();
    const existing = cart.find((i) => i.productId === p.id);
    if (existing) {
      if (existing.quantity >= p.stock) { setNotice(`Only ${p.stock} in stock for ${p.name}`); return; }
      existing.quantity += 1;
    } else {
      cart.push({ productId: p.id, name: p.name, price: p.price, image: p.image, quantity: 1, stock: p.stock });
    }
    saveCart(cart);
    setNotice(`${p.name} added to cart`);
    setTimeout(() => setNotice(""), 2000);
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-teal-800 to-teal-950 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <p className="text-teal-200 font-medium mb-3">Your everyday marketplace</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl">Shop quality products from trusted sellers</h1>
          <p className="mt-4 text-teal-100 max-w-xl text-lg">A simple, secure marketplace with roles for admins, sellers, buyers, and moderators.</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products or sellers..."
              className="flex-1 rounded-lg px-4 py-3 text-zinc-900 bg-white placeholder:text-zinc-400 outline-none ring-2 ring-transparent focus:ring-teal-300"
            />
            <a href="#products" className="rounded-lg bg-white text-teal-900 font-semibold px-6 py-3 text-center hover:bg-teal-50">Browse</a>
          </div>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">Products</h2>
            <p className="text-zinc-600 mt-1">{filtered.length} item{filtered.length === 1 ? "" : "s"} available</p>
          </div>
        </div>

        {notice && <div className="mb-6 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 px-4 py-3 text-sm">{notice}</div>}

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center text-zinc-600">
            <p className="text-lg font-medium text-zinc-800">No products found</p>
            <p className="mt-1">Try a different search, or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <div key={p.id} className="group rounded-xl border border-zinc-200 bg-white overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                <div className="aspect-[4/3] bg-zinc-100 overflow-hidden">
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-zinc-900 leading-snug">{p.name}</h3>
                    <span className="font-semibold text-teal-800 whitespace-nowrap">${p.price.toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-zinc-600 mt-2 line-clamp-2 flex-1">{p.description}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                    <span>By {p.sellerName}</span>
                    <span className={p.stock > 0 ? "text-emerald-700" : "text-red-600"}>{p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => addToCart(p)}
                      disabled={p.stock <= 0}
                      className="flex-1 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Add to cart
                    </button>
                    <Link href={`/products/${p.id}`} className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50">
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
