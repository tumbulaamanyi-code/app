import { connection } from "next/server";
import { readDB } from "@/lib/db";
import { StoreFront } from "@/components/StoreFront";

export default async function Home() {
  await connection();
  const db = await readDB();
  const products = db.products
    .filter((p) => !p.blocked)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(({ id, name, description, price, stock, image, sellerName }) => ({ id, name, description, price, stock, image, sellerName }));
  return <StoreFront initialProducts={products} />;
}
