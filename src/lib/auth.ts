import { cookies } from "next/headers";
import { readDB } from "./db";
import type { SafeUser, User, Role } from "./types";
import { safeUser } from "./db";

export const SESSION_COOKIE = "session_token";

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await readDB();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || user.blocked) return null;
  return user;
}

export async function getCurrentSafeUser(): Promise<SafeUser | null> {
  const user = await getCurrentUser();
  return user ? safeUser(user) : null;
}

export function requireRole(user: User | null, roles: Role[]): user is User {
  return !!user && roles.includes(user.role) && !user.blocked;
}
