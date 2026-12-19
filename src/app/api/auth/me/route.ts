import { NextResponse } from "next/server";
import { getCurrentSafeUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentSafeUser();
  return NextResponse.json({ user });
}
