import { NextResponse } from "next/server";
import { readDB, writeDB, makeId } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth";
import type { OrderItem } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDB();
  let orders = db.orders;
  if (user.role === "buyer") {
    orders = orders.filter((o) => o.buyerId === user.id);
  } else if (user.role === "seller") {
    orders = orders.filter((o) => o.items.some((i) => i.sellerId === user.id));
  } // super_admin sees all
  orders = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["buyer"])) {
    return NextResponse.json({ error: "Only buyers can place orders" }, { status: 403 });
  }
  const body = await req.json().catch(() => null) as { items?: { productId: string; quantity: number }[] } | null;
  const itemsIn = body?.items || [];
  if (!itemsIn.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

  const db = await readDB();
  const orderItems: OrderItem[] = [];
  for (const it of itemsIn) {
    const product = db.products.find((p) => p.id === it.productId && !p.blocked);
    if (!product) return NextResponse.json({ error: `Product unavailable` }, { status: 400 });
    const qty = Math.max(1, Math.floor(Number(it.quantity) || 1));
    if (product.stock < qty) return NextResponse.json({ error: `Not enough stock for ${product.name}` }, { status: 400 });
    product.stock -= qty;
    orderItems.push({ productId: product.id, name: product.name, price: product.price, quantity: qty, sellerId: product.sellerId });
  }
  const total = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const order = {
    id: makeId(),
    buyerId: user!.id,
    buyerName: user!.name,
    items: orderItems,
    total,
    status: "pending" as const,
    createdAt: new Date().toISOString(),
  };
  db.orders.unshift(order);
  await writeDB(db);
  return NextResponse.json({ order }, { status: 201 });
}
