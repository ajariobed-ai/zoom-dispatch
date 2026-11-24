import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOwner } from "@/lib/auth";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = {
  title: "Owner workspace",
  robots: { index: false, follow: false },
};

export default async function OwnerPage() {
  const owner = await getOwner();
  if (!owner) redirect("/owner/login");

  return (
    <section className="wrap simple-page">
      <h1>Owner workspace</h1>
      <p>Signed in as {owner.email}.</p>
      <SignOutButton />
    </section>
  );
}
