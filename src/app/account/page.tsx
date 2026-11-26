import { redirect } from "next/navigation";
import { getOwner, getUser } from "@/lib/auth";

export default async function AccountPage() {
  if (!(await getUser())) redirect("/sign-in");
  redirect((await getOwner()) ? "/owner" : "/vendors/account");
}
