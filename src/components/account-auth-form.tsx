"use client";

import { useEffect, useState, type FormEvent } from "react";

export function AccountAuthForm({ mode, accountType = "vendor", selectedProfile, next, onChoose, onRegistered }: { mode: "sign-in" | "sign-up"; accountType?: "customer" | "vendor"; selectedProfile?: "client" | "vendor" | "admin"; next?: "send"; onChoose?: () => void; onRegistered?: () => void }) {
  const signingUp = mode === "sign-up";
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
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
        headers: { "Content-Type": "application/json", ...(!signingUp && selectedProfile ? { "x-dispatch-profile": selectedProfile } : {}) },
        body: JSON.stringify({
          email: String(data.get("email")).trim().toLowerCase(),
          password: data.get("password"),
          ...(signingUp ? { accountType, name: String(data.get("name")).trim() } : {}),
        }),
      });
      if (response.ok) {
        if (signingUp) onRegistered?.();
        else if (selectedProfile === "admin") window.location.replace("/owner");
        else window.location.replace(next === "send" ? "/send" : "/account");
        return;
      }
      if (response.status === 429) setError("Too many attempts. Wait a minute and try again.");
      else if (response.status >= 500) setError("Account access is temporarily unavailable. Try again shortly.");
      else if (!signingUp && response.status === 403 && (await response.json()).code === "PROFILE_MISMATCH") {
        setError(selectedProfile === "admin" ? "This account doesn’t have staff access." : "This account belongs to a different profile. Choose your registered profile to log in.");
      }
      else if (signingUp) setError("We couldn’t create your account. Check the details or log in if you already registered.");
      else setError("Check your email and password and try again.");
    } catch {
      setError("We couldn’t reach the account service. Try again.");
    }
    setPending(false);
  }

  return (
    <form className="form-card" method="post" onSubmit={submit} aria-busy={pending}>
      {error && <p className="error-summary" role="alert">{error} {!signingUp && onChoose && <button type="button" className="text-link" onClick={onChoose}>Choose profile</button>}</p>}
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
      <button className="button" type="submit" disabled={!ready || pending}>
        {signingUp ? (pending ? "Creating account…" : "Sign up") : (pending ? "Logging in…" : "Log in")}
      </button>
    </form>
  );
}
