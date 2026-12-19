import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({})) as { status?: string };
  const status = body.status;
  const allowed = ["pending", "paid", "shipped", "cancelled"] as const;
  if (!status || !allowed.includes(status as any)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const db = await readDB();
  const order = db.orders.find((o) => o.id === id);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isBuyerOwner = order.buyerId === user.id;
  const isSellerOnOrder = order.items.some((i) => i.sellerId === user.id);
  const isAdmin = user.role === "super_admin";

  // buyers can cancel their own pending order; sellers/admin can update status
  if (status === "cancelled" && isBuyerOwner && order.status === "pending") {
    order.status = "cancelled";
  } else if (isAdmin || (user.role === "seller" && isSellerOnOrder)) {
    order.status = status as any;
  } else {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await writeDB(db);
  return NextResponse.json({ order });
}
