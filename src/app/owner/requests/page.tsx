import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";

export default async function Requests() {
  await requireOwner();
  redirect("/owner/customers");
}
