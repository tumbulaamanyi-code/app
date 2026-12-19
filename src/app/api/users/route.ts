import { NextResponse } from "next/server";
import { readDB, writeDB, makeId, hash, safeUser } from "@/lib/db";
import { getCurrentUser, requireRole } from "@/lib/auth";
import type { Role } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!requireRole(user, ["super_admin", "blocker"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const db = await readDB();
  const users = db.users.map(safeUser).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["super_admin"])) {
    return NextResponse.json({ error: "Only super admin can create users" }, { status: 403 });
  }
  const body = await req.json().catch(() => null) as { name?: string; email?: string; password?: string; role?: Role } | null;
  const name = body?.name?.trim();
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password || "";
  const role = body?.role as Role;
  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  if (!["super_admin", "seller", "buyer", "blocker"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }
  const db = await readDB();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }
  const newUser = { id: makeId(), name, email, passwordHash: hash(password), role, blocked: false, createdAt: new Date().toISOString() };
  db.users.push(newUser);
  await writeDB(db);
  return NextResponse.json({ user: safeUser(newUser) }, { status: 201 });
}
