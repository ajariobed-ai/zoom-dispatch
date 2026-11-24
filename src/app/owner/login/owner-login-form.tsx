"use client";

import { useState, type FormEvent } from "react";

export function OwnerLoginForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email")).trim().toLowerCase(),
          password: data.get("password"),
        }),
      });
      if (response.ok) {
        window.location.replace("/owner");
        return;
      }
      if (response.status === 429) setError("Too many attempts. Wait a minute and try again.");
      else if (response.status >= 500) setError("Sign-in is temporarily unavailable. Try again shortly.");
      else setError("Check your email and password and try again.");
    } catch {
      setError("We couldn’t reach the sign-in service. Try again.");
    }
    setPending(false);
  }

  return (
    <form className="form-card" method="post" onSubmit={signIn} aria-busy={pending}>
      {error && <p className="error-summary" role="alert">{error}</p>}
      <div className="field-grid">
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="username" maxLength={254} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" maxLength={128} required />
        </div>
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
