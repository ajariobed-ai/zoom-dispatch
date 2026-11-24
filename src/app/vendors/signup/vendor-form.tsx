"use client";

import { useActionState, useState, type InputHTMLAttributes } from "react";
import Link from "next/link";
import { submitVendor, type VendorFormState } from "./action";

const fields = [
  { name: "businessName", label: "Business name", autoComplete: "organization", maxLength: 100, required: true },
  { name: "ownerName", label: "Owner name", autoComplete: "name", maxLength: 100, required: true },
  { name: "phone", label: "Contact phone", type: "tel", autoComplete: "tel", maxLength: 25, required: true },
  { name: "instagram", label: "Instagram handle (optional)", placeholder: "@yourbusiness", maxLength: 31 },
  { name: "pickupArea", label: "Pickup area", placeholder: "Example: Ring Road", maxLength: 100, required: true },
  { name: "weeklyDeliveries", label: "Estimated deliveries per week", type: "number", min: 0, max: 9999999, step: 1, required: true },
] as const satisfies ReadonlyArray<InputHTMLAttributes<HTMLInputElement> & { label: string }>;

type Field = (typeof fields)[number]["name"];

export function VendorForm({ submissionId }: { submissionId: string }) {
  const [state, action, pending] = useActionState(submitVendor.bind(null, submissionId), { status: "idle" } as VendorFormState);
  const [values, setValues] = useState<Partial<Record<Field, string>>>({});

  if (state.status === "saved") {
    return (
      <section className="form-card confirmation" role="status">
        <h2>Application received</h2>
        <p>Zoom Dispatch will review your details and contact you on the number you provided.</p>
        <Link className="text-link" href="/">Back to home</Link>
      </section>
    );
  }

  return (
    <form className="form-card" action={action} aria-busy={pending}>
      {state.status === "invalid" && <p className="error-summary" role="alert">Check the fields marked below.</p>}
      {state.status === "failed" && <p className="error-summary" role="alert">We couldn’t save your application. Please try again.</p>}
      <div className="field-grid">
        {fields.map(({ label, name, ...attributes }) => {
          const error = state.errors?.[name]?.[0];
          return (
            <div className="field" key={name}>
              <label htmlFor={name}>{label}</label>
              <input {...attributes} id={name} name={name} value={values[name] ?? ""}
                onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
                aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined} />
              {error && <p className="field-error" id={`${name}-error`}>{error}</p>}
            </div>
          );
        })}
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Submitting…" : "Submit application"}</button>
    </form>
  );
}
