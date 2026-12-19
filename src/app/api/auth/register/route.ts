import { NextResponse } from "next/server";
import { readDB, writeDB, hash, makeId, makeToken, safeUser } from "@/lib/db";
import type { Role } from "@/lib/types";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { name?: string; email?: string; password?: string; role?: Role } | null;
  const name = body?.name?.trim();
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password || "";
  const role = (body?.role || "buyer") as Role;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, email and password are required" }, { status: 400 });
  }
  if (!["buyer", "seller"].includes(role)) {
    return NextResponse.json({ error: "Only buyer or seller can self-register" }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
  }

  const db = await readDB();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const user = {
    id: makeId(),
    name,
    email,
    passwordHash: hash(password),
    role,
    blocked: false,
    createdAt: new Date().toISOString(),
  };
  const token = makeToken();
  db.users.push(user);
  db.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  await writeDB(db);

  const res = NextResponse.json({ user: safeUser(user) });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
