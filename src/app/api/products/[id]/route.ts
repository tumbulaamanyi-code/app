import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDB();
  const product = db.products.find((p) => p.id === id);
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => ({})) as Record<string, unknown>;

  // Block/unblock: blocker or super_admin
  if (typeof body.blocked === "boolean") {
    if (!requireRole(user, ["blocker", "super_admin"])) {
      return NextResponse.json({ error: "Only blocker/admin can block products" }, { status: 403 });
    }
    product.blocked = body.blocked;
    await writeDB(db);
    return NextResponse.json({ product });
  }

  // Edit: owner seller or super_admin
  const isOwner = product.sellerId === user.id;
  if (!(isOwner && user.role === "seller") && user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (typeof body.name === "string") product.name = body.name.trim();
  if (typeof body.description === "string") product.description = body.description.trim();
  if (typeof body.price === "number" && Number.isFinite(body.price)) product.price = body.price;
  if (typeof body.stock === "number") product.stock = Math.max(0, Math.floor(body.stock));
  if (typeof body.image === "string") product.image = body.image.trim();
  await writeDB(db);
  return NextResponse.json({ product });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDB();
  const product = db.products.find((p) => p.id === id);
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const isOwner = product.sellerId === user.id && user.role === "seller";
  if (!isOwner && user.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  db.products = db.products.filter((p) => p.id !== id);
  await writeDB(db);
  return NextResponse.json({ ok: true });
}
