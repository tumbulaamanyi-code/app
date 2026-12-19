import { connection } from "next/server";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { AddToCartButton } from "@/components/AddToCartButton";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const db = await readDB();
  const product = db.products.find((p) => p.id === id);

  if (!product || product.blocked) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">Product not found</h1>
        <p className="mt-2 text-zinc-600">This product may have been removed or is unavailable.</p>
        <Link href="/" className="inline-block mt-6 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800">Back to shop</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/" className="text-sm text-teal-700 hover:underline">&larr; Back to shop</Link>
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200 aspect-[4/3]">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        </div>
        <div>
          <p className="text-sm text-zinc-500">Sold by {product.sellerName}</p>
          <h1 className="mt-2 text-3xl font-bold text-zinc-900">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold text-teal-800">${product.price.toFixed(2)}</p>
          <p className="mt-4 text-zinc-700 leading-7">{product.description || "No description provided."}</p>
          <p className={`mt-4 text-sm font-medium ${product.stock > 0 ? "text-emerald-700" : "text-red-600"}`}>
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>
          <div className="mt-6 flex gap-3">
            <AddToCartButton product={{ id: product.id, name: product.name, price: product.price, image: product.image, stock: product.stock }} />
            <Link href="/cart" className="rounded-lg border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50">Go to cart</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
