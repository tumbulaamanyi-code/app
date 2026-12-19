import { NextResponse } from "next/server";
import { readDB, writeDB, safeUser } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth";
import type { Role } from "@/lib/types";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const actor = await getCurrentUser();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readDB();
  const target = db.users.find((u) => u.id === id);
  if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json().catch(() => ({})) as { blocked?: boolean; role?: Role; name?: string };

  // Block/unblock: super_admin or blocker (blocker cannot touch super_admin or other blockers? keep simple: cannot touch super_admin)
  if (typeof body.blocked === "boolean") {
    if (!requireRole(actor, ["super_admin", "blocker"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (target.role === "super_admin") {
      return NextResponse.json({ error: "Cannot block a super admin" }, { status: 400 });
    }
    if (actor.role === "blocker" && target.role === "blocker") {
      return NextResponse.json({ error: "Blockers cannot block other blockers" }, { status: 403 });
    }
    if (target.id === actor.id) {
      return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 });
    }
    target.blocked = body.blocked;
    // invalidate sessions when blocking
    if (body.blocked) {
      db.sessions = db.sessions.filter((s) => s.userId !== target.id);
    }
    await writeDB(db);
    return NextResponse.json({ user: safeUser(target) });
  }

  // Role/name changes: super_admin only
  if (!requireRole(actor, ["super_admin"])) {
    return NextResponse.json({ error: "Only super admin can update user roles" }, { status: 403 });
  }
  if (body.role && ["super_admin", "seller", "buyer", "blocker"].includes(body.role)) {
    if (target.id === actor.id && body.role !== "super_admin") {
      return NextResponse.json({ error: "Cannot demote yourself" }, { status: 400 });
    }
    target.role = body.role;
  }
  if (typeof body.name === "string" && body.name.trim()) target.name = body.name.trim();
  await writeDB(db);
  return NextResponse.json({ user: safeUser(target) });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const actor = await getCurrentUser();
  if (!requireRole(actor, ["super_admin"])) {
    return NextResponse.json({ error: "Only super admin can delete users" }, { status: 403 });
  }
  if (actor!.id === id) return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
  const db = await readDB();
  const before = db.users.length;
  db.users = db.users.filter((u) => u.id !== id);
  if (db.users.length === before) return NextResponse.json({ error: "Not found" }, { status: 404 });
  db.sessions = db.sessions.filter((s) => s.userId !== id);
  db.products = db.products.filter((p) => p.sellerId !== id);
  await writeDB(db);
  return NextResponse.json({ ok: true });
}
