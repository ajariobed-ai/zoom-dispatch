import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";

export default async function AccountPage() {
  const profile = await getProfile();
  if (profile === "rider" || profile === "rider-disabled") redirect("/rider");
  if (profile === "admin") redirect("/owner");
  if (profile === "vendor") redirect("/vendors/account");
  if (profile === "client") redirect("/clients/account");
  redirect("/sign-in");
}
