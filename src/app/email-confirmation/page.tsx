import Link from "next/link";
import { redirect } from "next/navigation";

export default async function EmailConfirmation({ searchParams }: {
  searchParams: Promise<{ profile?: string; next?: string; error?: string }>;
}) {
  const { profile, next, error } = await searchParams;
  const params = new URLSearchParams({ profile: profile === "vendor" ? "vendor" : "client" });
  if (next === "send") params.set("next", "send");
  const login = profile === "admin" ? "/owner/login" : "/sign-in?" + params;
  if (!error) redirect(login);
  return (
    <section className="wrap form-page">
      <h1>This verification link is no longer valid</h1>
      <p>Log in with your email and password to request a fresh verification link.</p>
      <Link className="button" href={login}>Return to login</Link>
    </section>
  );
}
