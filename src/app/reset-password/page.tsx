"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [login, setLogin] = useState("/sign-in?profile=client");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    setToken(new URLSearchParams(url.hash.slice(1)).get("token") ?? "");
    const params = new URLSearchParams({ profile: url.searchParams.get("profile") === "vendor" ? "vendor" : "client" });
    if (url.searchParams.get("next") === "send") params.set("next", "send");
    setLogin("/sign-in?" + params);
    setReady(true);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    if (values.get("password") !== values.get("confirm")) {
      setError("Enter the same password in both fields.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: values.get("password") }),
      });
      if (response.ok) {
        setDone(true);
        setToken("");
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      } else if ((await response.json()).code === "INVALID_TOKEN") setToken("");
      else setError(response.status === 429 ? "Wait a minute and try again." : "Couldn’t update your password. Please try again.");
    } catch {
      setError("Couldn’t reach Zoom Dispatch. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return <section className="wrap form-page">
    <h1>{done ? "Password updated" : "Reset your password"}</h1>
    {done ? <p>Log in with your new password to continue.</p> : ready && (token ?
      <form className="form-card" onSubmit={submit} method="post">
        <div className="field-grid">
          <div className="field"><label htmlFor="new-password">New password</label>
            <input type="password" name="password" id="new-password" autoComplete="new-password" minLength={12} maxLength={128} required aria-describedby="password-hint" />
            <p id="password-hint">Use at least 12 characters.</p></div>
          <div className="field"><label htmlFor="confirm-password">Confirm new password</label>
            <input type="password" name="confirm" id="confirm-password" autoComplete="new-password" minLength={12} maxLength={128} required /></div>
        </div>
        {error && <p role="alert" className="error-summary">{error}</p>}
        <button className="button" disabled={pending}>Update password</button>
      </form> : <p>This link is invalid or expired. Choose “Forgot password?” at login to request another.</p>)}
    <Link className="text-link" href={login}>Return to login</Link>
  </section>;
}
