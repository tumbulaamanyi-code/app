import { NextResponse } from "next/server";
import { readDB, writeDB, makeId } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth";

export async function GET(req: Request) {
  const db = await readDB();
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "1";
  if (all) {
    const user = await getCurrentUser();
    if (!user || (user.role !== "super_admin" && user.role !== "blocker" && user.role !== "seller")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    let products = db.products.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (user.role === "seller") products = products.filter((p) => p.sellerId === user.id);
    return NextResponse.json({ products });
  }
  const products = db.products.filter((p) => !p.blocked).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["seller", "super_admin"])) {
    return NextResponse.json({ error: "Only sellers can create products" }, { status: 403 });
  }
  const body = await req.json().catch(() => null) as { name?: string; description?: string; price?: number; stock?: number; image?: string } | null;
  const name = body?.name?.trim();
  const description = body?.description?.trim() || "";
  const price = Number(body?.price);
  const stock = Math.max(0, Math.floor(Number(body?.stock ?? 0)));
  const image = body?.image?.trim() || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop";
  if (!name || !Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "Name and valid price are required" }, { status: 400 });
  }
  const db = await readDB();
  const product = {
    id: makeId(),
    sellerId: user!.id,
    sellerName: user!.name,
    name,
    description,
    price,
    stock,
    image,
    blocked: false,
    createdAt: new Date().toISOString(),
  };
  db.products.unshift(product);
  await writeDB(db);
  return NextResponse.json({ product }, { status: 201 });
}
