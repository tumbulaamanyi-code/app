"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminDashboard } from "@/components/dashboards/AdminDashboard";
import { SellerDashboard } from "@/components/dashboards/SellerDashboard";
import { BuyerDashboard } from "@/components/dashboards/BuyerDashboard";
import { BlockerDashboard } from "@/components/dashboards/BlockerDashboard";

export type Me = { id: string; name: string; email: string; role: "super_admin" | "seller" | "buyer" | "blocker" };

export default function DashboardPage() {
  const [user, setUser] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) { router.push("/login"); return; }
        setUser(d.user);
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12 text-zinc-600">Loading dashboard...</div>;
  if (!user) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-medium text-teal-700 uppercase tracking-wide">Dashboard</p>
        <h1 className="text-3xl font-bold text-zinc-900 mt-1">Hello, {user.name}</h1>
        <p className="text-zinc-600 mt-1">
          {user.role === "super_admin" && "You have full control over users, products, and orders."}
          {user.role === "seller" && "Manage your products and track orders for your items."}
          {user.role === "buyer" && "View your orders and keep shopping."}
          {user.role === "blocker" && "Moderate the marketplace by blocking or unblocking users and products."}
        </p>
      </div>

      {user.role === "super_admin" && <AdminDashboard me={user} />}
      {user.role === "seller" && <SellerDashboard me={user} />}
      {user.role === "buyer" && <BuyerDashboard me={user} />}
      {user.role === "blocker" && <BlockerDashboard me={user} />}
    </div>
  );
}
