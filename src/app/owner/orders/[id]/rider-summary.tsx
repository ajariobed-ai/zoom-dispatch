"use client";

import { useRef, useState } from "react";

export function RiderSummary({ summary }: { summary: string }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
      setMessage("Copied. You can paste it into Telegram.");
    } catch {
      field.current?.focus();
      field.current?.select();
      setMessage("The summary is selected. Copy it to paste into Telegram.");
    }
  }

  return (
    <div className="owner-list">
      <textarea className="owner-summary" aria-label="Rider address summary" ref={field} value={summary} readOnly rows={12} />
      <button className="button owner-secondary" type="button" onClick={copySummary}>Copy for Telegram</button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
