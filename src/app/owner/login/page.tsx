import { redirect } from "next/navigation";

export default function LegacyOwnerLoginPage() {
  redirect("/sign-in?profile=admin");
}
