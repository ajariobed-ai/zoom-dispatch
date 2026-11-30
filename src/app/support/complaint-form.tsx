"use client";

import { useState, type FormEvent } from "react";
import { complaintLabels, maxComplaintPhotoBytes } from "@/lib/complaints";
import type { ComplaintFormState } from "./submit";

export function ComplaintForm({ id, initialOrderCode = "" }: { id: string; initialOrderCode?: string }) {
  const [state, setState] = useState<ComplaintFormState>({ status: "idle" });
  const [pending, setPending] = useState(false);
  const [code, setCode] = useState(initialOrderCode);
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [fileError, setFileError] = useState("");
  const photoError = fileError || state.fields?.photo;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    try {
      const response = await fetch("/api/complaints", { method: "POST", body: data });
      const result = await response.json() as ComplaintFormState;
      setState(result);
    } catch {
      setState({ status: "error", message: "We couldn’t send your report. Check your connection and try again." });
    } finally {
      setPending(false);
    }
  }

  if (state.status === "saved") {
    return (
      <section className="form-card confirmation" role="status">
        <h2>Complaint received</h2>
        <p>Your report was sent to Zoom Dispatch. Call dispatch if you need to speak to someone about the delivery.</p>
      </section>
    );
  }

  return (
    <form className="form-card" action="/api/complaints" method="post" encType="multipart/form-data"
      onSubmit={submit} aria-busy={pending}>
      <input type="hidden" name="submissionId" value={id} />
      <h2 className="mb-4 text-2xl">Report a delivery problem</h2>
      {state.status === "error" && <p className="error-summary" role="alert">{state.message ?? "Check the fields marked below."}</p>}
      <div className="field-grid">
        <div className="field">
          <label htmlFor="complaint-code">Order code</label>
          <input id="complaint-code" name="orderCode" value={code} onChange={(event) => setCode(event.target.value)}
            aria-invalid={!!state.fields?.orderCode} aria-describedby={state.fields?.orderCode ? "complaint-code-error" : undefined}
            maxLength={64} autoCapitalize="characters" autoComplete="off" spellCheck={false} required />
          {state.fields?.orderCode && <p className="field-error" id="complaint-code-error">{state.fields.orderCode}</p>}
        </div>
        <div className="field">
          <label htmlFor="complaint-type">Problem type</label>
          <select id="complaint-type" name="type" value={type} onChange={(event) => setType(event.target.value)}
            aria-invalid={!!state.fields?.type} aria-describedby={state.fields?.type ? "complaint-type-error" : undefined} required>
            <option value="" disabled hidden>Choose a problem type</option>
            {Object.entries(complaintLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          {state.fields?.type && <p className="field-error" id="complaint-type-error">{state.fields.type}</p>}
        </div>
        <div className="field">
          <label htmlFor="complaint-description">What happened?</label>
          <textarea id="complaint-description" name="description" rows={4} value={description}
            onChange={(event) => setDescription(event.target.value)} maxLength={2000} minLength={5} required
            aria-invalid={!!state.fields?.description} aria-describedby={state.fields?.description ? "complaint-description-error" : undefined} />
          {state.fields?.description && <p className="field-error" id="complaint-description-error">{state.fields.description}</p>}
        </div>
        <div className="field">
          <label htmlFor="complaint-photo">Photo (optional)</label>
          <input id="complaint-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp"
            aria-invalid={!!photoError} aria-describedby={photoError ? "complaint-photo-hint complaint-photo-error" : "complaint-photo-hint"}
            onChange={(event) => {
              const file = event.target.files?.[0];
              let message = "";
              if (file?.size === 0) message = "Choose a non-empty photo, or clear the selection.";
              if (file && file.size > maxComplaintPhotoBytes) message = "Choose a photo no larger than 750 KiB, or clear the selection.";
              event.target.setCustomValidity(message);
              setFileError(message);
            }} />
          <p id="complaint-photo-hint" className="text-sm">One JPEG, PNG, or WebP up to 750 KiB.</p>
          {photoError && <p id="complaint-photo-error" className="field-error" role="alert">{photoError}</p>}
        </div>
      </div>
      <button type="submit" className="button" disabled={pending}>{pending ? "Sending…" : "Send complaint"}</button>
    </form>
  );
}
