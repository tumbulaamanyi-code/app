import { NextResponse } from "next/server";
import { readDB, writeDB, hash, makeToken, safeUser } from "@/lib/db";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as { email?: string; password?: string } | null;
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password || "";
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }
  const db = await readDB();
  const user = db.users.find((u) => u.email.toLowerCase() === email && u.passwordHash === hash(password));
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  if (user.blocked) {
    return NextResponse.json({ error: "Your account is blocked" }, { status: 403 });
  }
  const token = makeToken();
  db.sessions.push({ token, userId: user.id, createdAt: new Date().toISOString() });
  await writeDB(db);
  const res = NextResponse.json({ user: safeUser(user) });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
