import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { DB, SafeUser, User } from "./types";

const DB_PATH = process.env.VERCEL
  ? path.join("/tmp", "markethub-db.json")
  : path.join(process.cwd(), "data", "db.json");

const emptyDB: DB = { users: [], products: [], orders: [], sessions: [] };

async function ensureDB(): Promise<void> {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    const seed = createSeedDB();
    await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
  }
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function createSeedDB(): DB {
  const now = new Date().toISOString();
  const admin: User = {
    id: crypto.randomUUID(),
    name: "Super Admin",
    email: "admin@store.com",
    passwordHash: hashPassword("admin123"),
    role: "super_admin",
    blocked: false,
    createdAt: now,
  };
  const seller: User = {
    id: crypto.randomUUID(),
    name: "Demo Seller",
    email: "seller@store.com",
    passwordHash: hashPassword("seller123"),
    role: "seller",
    blocked: false,
    createdAt: now,
  };
  const buyer: User = {
    id: crypto.randomUUID(),
    name: "Demo Buyer",
    email: "buyer@store.com",
    passwordHash: hashPassword("buyer123"),
    role: "buyer",
    blocked: false,
    createdAt: now,
  };
  const blocker: User = {
    id: crypto.randomUUID(),
    name: "Demo Blocker",
    email: "blocker@store.com",
    passwordHash: hashPassword("blocker123"),
    role: "blocker",
    blocked: false,
    createdAt: now,
  };
  return {
    users: [admin, seller, buyer, blocker],
    products: [
      {
        id: crypto.randomUUID(),
        sellerId: seller.id,
        sellerName: seller.name,
        name: "Wireless Headphones",
        description: "Comfortable over-ear headphones with clear sound and long battery life.",
        price: 79.99,
        stock: 25,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop",
        blocked: false,
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        sellerId: seller.id,
        sellerName: seller.name,
        name: "Smart Watch",
        description: "Track your fitness, notifications, and daily goals with style.",
        price: 129.0,
        stock: 15,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop",
        blocked: false,
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        sellerId: seller.id,
        sellerName: seller.name,
        name: "Minimal Backpack",
        description: "Durable everyday backpack with laptop sleeve and smart compartments.",
        price: 59.5,
        stock: 40,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop",
        blocked: false,
        createdAt: now,
      },
    ],
    orders: [],
    sessions: [],
  };
}

export async function readDB(): Promise<DB> {
  await ensureDB();
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const data = JSON.parse(raw) as DB;
    return { ...emptyDB, ...data };
  } catch {
    const seed = createSeedDB();
    await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
}

export async function writeDB(db: DB): Promise<void> {
  await ensureDB();
  const tmp = DB_PATH + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf-8");
  await fs.rename(tmp, DB_PATH);
}

export function safeUser(user: User): SafeUser {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export function hash(password: string): string {
  return hashPassword(password);
}

export function makeId(): string {
  return crypto.randomUUID();
}

export function makeToken(): string {
  return crypto.randomBytes(32).toString("hex");
}
