"use client";

import { useEffect, useState, type FormEvent } from "react";

export function AccountAuthForm({ mode, accountType = "vendor", selectedProfile, next, onChoose, onRegistered }: { mode: "sign-in" | "sign-up"; accountType?: "customer" | "vendor"; selectedProfile?: "client" | "vendor" | "admin" | "rider"; next?: "send"; onChoose?: () => void; onRegistered?: () => void }) {
  const [recover, setRecover] = useState(false);
  const [address, setAddress] = useState("");
  const signingUp = mode === "sign-up";
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [verificationEmail, setVerificationEmail] = useState("");
  const [notice, setNotice] = useState("");
  const context = new URLSearchParams({ profile: selectedProfile ?? "client" });
  if (next === "send") context.set("next", "send");
  const callbackURL = "/email-confirmation?" + context;

  async function resend() {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/auth/send-verification-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: verificationEmail, callbackURL }),
      });
      if (response.status === 429) setError("Please wait a minute before requesting another email.");
      else if (!response.ok) setError("Email verification is temporarily unavailable. Try again shortly.");
      else setNotice("If this address needs verification, look for an email from Zoom Dispatch. Check your spam folder too.");
    } catch {
      setError("We couldn’t reach the email service. Try again shortly.");
    } finally {
      setPending(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();
    setPending(true);
    setError("");
    try {
      if (recover) {
        const response = await fetch("/api/auth/request-password-reset", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, redirectTo: next === "send" ? "/reset-password?next=send" : "/reset-password" }),
        });
        if (response.ok) setNotice("If there’s a verified account for this email, we’ll send a reset link.");
        else setError(response.status === 429 ? "Wait a minute before requesting another link." : "Please try again shortly.");
        return;
      }
      const response = await fetch(`/api/auth/${mode}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(!signingUp && selectedProfile ? { "x-dispatch-profile": selectedProfile } : {}) },
        body: JSON.stringify({
          email, callbackURL,
          password: data.get("password"),
          ...(signingUp ? { accountType, name: String(data.get("name")).trim() } : {}),
        }),
      });
      if (response.ok) {
        if (signingUp && response.headers.get("X-Verify-Email") === "required") setVerificationEmail(email);
        else if (signingUp) onRegistered?.();
        else if (selectedProfile === "admin") window.location.replace("/owner");
        else if (selectedProfile === "rider") window.location.replace("/rider");
        else window.location.replace(next === "send" ? "/send" : "/account");
        return;
      }
      if (response.status === 429) setError("Too many attempts. Wait a minute and try again.");
      else if (response.status >= 500) setError("Account access is temporarily unavailable. Try again shortly.");
      else if (!signingUp && response.status === 403) {
        const { code } = await response.json();
        if (code === "EMAIL_NOT_VERIFIED") setVerificationEmail(email);
        else if (code === "PROFILE_MISMATCH")
          setError(selectedProfile === "admin" ? "This account doesn’t have staff access." : selectedProfile === "rider" ? "This account doesn’t have rider access." : "This account belongs to a different profile. Choose your registered profile to log in.");
        else setError("We couldn’t log you in. Try again.");
      }
      else if (signingUp) setError("We couldn’t create your account. Check the details or log in if you already registered.");
      else setError("Check your email and password and try again.");
    } catch {
      setError("We couldn’t reach the account service. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (verificationEmail) return (
    <section className="form-card" aria-live="polite">
      <h2 className="text-xl font-bold">Check your email</h2>
      <p>Open the verification link for {verificationEmail} to continue. It expires in one hour.</p>
      <p>If it hasn’t arrived, check your spam folder or request another link.</p>
      {error && <p role="alert" className="error-summary">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <button type="button" className="button" disabled={pending} onClick={resend}>Resend verification email</button>
    </section>
  );

  return (
    <form className="form-card" method="post" onSubmit={submit} aria-busy={pending}>
      {error && <p className="error-summary" role="alert">{error} {!signingUp && onChoose && <button type="button" className="text-link" onClick={onChoose}>Choose profile</button>}</p>}
      {recover && <h3 className="text-xl font-bold">Reset your password</h3>}
      {recover && notice && <p role="status">{notice}</p>}
      <div className="field-grid">
        {signingUp && <div className="field">
          <label htmlFor="account-name">Your name</label>
          <input id="account-name" name="name" autoComplete="name" minLength={2} maxLength={100} required />
        </div>}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" value={address} onChange={e => {setAddress(e.target.value); setNotice("");}} type="email" autoComplete="username" maxLength={254} required />
        </div>
        {!recover && <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete={signingUp ? "new-password" : "current-password"}
            minLength={signingUp ? 12 : undefined} maxLength={128} aria-describedby={signingUp ? "account-password-hint" : undefined} required />
          {signingUp && <p id="account-password-hint">Use at least 12 characters.</p>}
          {!signingUp && (selectedProfile === "client" || selectedProfile === "vendor") && <button type="button" className="text-link w-fit" onClick={() => {setError(""); setRecover(true);}}>Forgot password?</button>}
        </div>}
      </div>
      <button className="button" type="submit" disabled={!ready || pending}>
        {recover ? "Send reset link" : signingUp ? (pending ? "Creating account…" : "Sign up") : (pending ? "Logging in…" : "Log in")}
      </button>
      {recover && <button type="button" className="text-link ml-4" onClick={() => {setNotice(""); setError(""); setRecover(false);}}>Back to login</button>}
    </form>
  );
}
