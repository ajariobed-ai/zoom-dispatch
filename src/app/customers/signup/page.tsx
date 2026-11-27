import { redirect } from "next/navigation";
import { AccountAuthForm } from "@/components/account-auth-form";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Customer sign-up" };

export default async function CustomerSignup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getUser()) redirect("/send");
  const { next } = await searchParams;
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro"><h1>Customer sign-up</h1><p>Create an account to request a rider and follow your deliveries.</p></div>
    <AccountAuthForm mode="sign-up" accountType="customer" next={next === "send" ? "send" : undefined} />
  </section>;
}
