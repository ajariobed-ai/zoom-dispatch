"use client";

import { useState } from "react";

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST" });
      if (response.ok) {
        window.location.replace("/owner/login");
        return;
      }
    } catch {
      // The user can retry when the connection returns.
    }
    setFailed(true);
    setPending(false);
  }

  return (
    <>
      {failed && <p className="field-error" role="alert">Sign-out failed. Please try again.</p>}
      <button className="button" type="button" disabled={pending} onClick={signOut}>
        {pending ? "Signing out…" : "Sign out"}
      </button>
    </>
  );
}
