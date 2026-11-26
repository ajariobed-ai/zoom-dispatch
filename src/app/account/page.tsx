import { redirect } from "next/navigation";
import { getOwner, getUser } from "@/lib/auth";

import { getDatabase } from "@/lib/db";

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  if (await getOwner()) redirect("/owner");
  const customer = await getDatabase().query('SELECT 1 FROM "user" WHERE id = $1 AND "accountType" = $2 AND NOT EXISTS (SELECT 1 FROM vendors WHERE account_user_id = $1)', [user.id, "customer"]);
  redirect(customer.rowCount ? "/deliveries" : "/vendors/account");
}
