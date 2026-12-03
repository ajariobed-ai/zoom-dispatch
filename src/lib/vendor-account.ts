import "server-only";
import { redirect } from "next/navigation";
import { getProfile, getUser } from "./auth";
import { getDatabase } from "./db";

export async function requireVendorAccount() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  const profile = await getProfile();
  if (profile !== "vendor") redirect("/account");
  return user;
}

export async function getVendorApplication(userId: string) {
  const { rows } = await getDatabase().query<{
    business_name: string;
    pickup_area: string;
    instagram: string | null;
    status: "new" | "approved" | "rejected";
    weekly_deliveries: number;
  }>(
    "SELECT business_name, pickup_area, instagram, status, weekly_deliveries FROM vendors WHERE account_user_id = $1",
    [userId],
  );
  return rows[0] ?? null;
}
