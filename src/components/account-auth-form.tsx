"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export function AccountAuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const signingUp = mode === "sign-up";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/${mode}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email")).trim().toLowerCase(),
          password: data.get("password"),
          ...(signingUp ? { name: String(data.get("name")).trim() } : {}),
        }),
      });
      if (response.ok) {
        window.location.replace(signingUp ? "/sign-in?created=1" : "/account");
        return;
      }
      if (response.status === 429) setError("Too many attempts. Wait a minute and try again.");
      else if (response.status >= 500) setError("Account access is temporarily unavailable. Try again shortly.");
      else if (signingUp) setError("We couldn’t create your account. Check the details or sign in if you already registered.");
      else setError("Check your email and password and try again.");
    } catch {
      setError("We couldn’t reach the account service. Try again.");
    }
    setPending(false);
  }

  return (
    <form className="form-card" method="post" onSubmit={submit} aria-busy={pending}>
      {error && <p className="error-summary" role="alert">{error}</p>}
      <div className="field-grid">
        {signingUp && <div className="field">
          <label htmlFor="account-name">Your name</label>
          <input id="account-name" name="name" autoComplete="name" minLength={2} maxLength={100} required />
        </div>}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="username" maxLength={254} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete={signingUp ? "new-password" : "current-password"}
            minLength={signingUp ? 12 : undefined} maxLength={128} aria-describedby={signingUp ? "account-password-hint" : undefined} required />
          {signingUp && <p id="account-password-hint">Use at least 12 characters.</p>}
        </div>
      </div>
      <button className="button" type="submit" disabled={pending}>
        {signingUp ? (pending ? "Creating account…" : "Create account") : (pending ? "Signing in…" : "Sign in")}
      </button>
      <p className="account-form-help">
        {signingUp ? <>Already have an account? <Link className="text-link" href="/sign-in">Sign in</Link></>
          : <>New vendor? <Link className="text-link" href="/vendors/signup">Sign up</Link></>}
      </p>
    </form>
  );
}
