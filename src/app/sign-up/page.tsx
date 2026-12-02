import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";

export default async function Signup() {
  if (await getUser()) redirect("/account");
  redirect("/account-access?mode=sign-up");
}
