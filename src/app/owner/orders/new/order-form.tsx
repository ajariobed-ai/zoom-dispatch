"use client";

import { useActionState, useState } from "react";
import { addressAreas } from "@/lib/dispatch";
import { createOrder, type OwnerActionState } from "../../actions";

const addressInputs = [
  { name: "street", label: "Street and house number", maxLength: 200, required: true },
  { name: "landmark", label: "Nearest landmark", maxLength: 150, required: true },
  { name: "landmarkDescription", label: "Detailed directions for the rider", maxLength: 250, minLength: 10, required: true },
  { name: "phone", label: "Contact phone at this address", type: "tel", maxLength: 25, required: true },
] as const;

export function OrderForm({ id, vendors }: { id: string; vendors: { id: string; business_name: string }[] }) {
  const [state, action, pending] = useActionState(createOrder.bind(null, id), {} as OwnerActionState);
  const [values, setValues] = useState<Record<string, string>>({});
  const bind = (name: string) => ({
    id: name,
    name,
    value: values[name] ?? "",
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [name]: value }));
    },
    "aria-invalid": state.errors?.[name] ? true as const : undefined,
    "aria-describedby": state.errors?.[name] ? `${name}-error` : undefined,
  });
  const error = (name: string) => state.errors?.[name] && (
    <p className="field-error" id={`${name}-error`}>{state.errors[name]}</p>
  );

  return (
    <form className="owner-list" action={action} aria-busy={pending}>
      {state.message && <p className="owner-message" role="alert">{state.message}</p>}
      <div className="owner-card owner-grid owner-two">
        <div className="field">
          <label htmlFor="vendorId">Vendor (optional)</label>
          <select {...bind("vendorId")}>
            <option value="">Direct order</option>
            {vendors.map((vendor) => <option key={vendor.id} value={vendor.id}>{vendor.business_name}</option>)}
          </select>
          {error("vendorId")}
        </div>
        <div className="field">
          <label htmlFor="riderName">Rider name (optional)</label>
          <input {...bind("riderName")} maxLength={100} />
          {error("riderName")}
        </div>
      </div>
      <div className="owner-grid owner-two">
        {(["pickup", "dropoff"] as const).map((prefix) => (
          <fieldset key={prefix} className="owner-card owner-list">
            <legend>{prefix === "pickup" ? "Pickup address" : "Drop-off address"}</legend>
            <p>Enter clear written directions for the rider. No map pin is needed.</p>
            <div className="field">
              <label htmlFor={`${prefix}.area`}>Area</label>
              <select {...bind(`${prefix}.area`)} required>
                <option value="">Choose an area</option>
                {addressAreas.map((area) => <option key={area}>{area}</option>)}
              </select>
              {error(`${prefix}.area`)}
            </div>
            {values[`${prefix}.area`] === "Other area" && (
              <div className="field">
                <label htmlFor={`${prefix}.otherArea`}>Area name</label>
                <input {...bind(`${prefix}.otherArea`)} required maxLength={100} />
                {error(`${prefix}.otherArea`)}
              </div>
            )}
            {addressInputs.map(({ name, label, ...attributes }) => {
              const id = `${prefix}.${name}`;
              return (
                <div className="field" key={name}>
                  <label htmlFor={id}>{label}</label>
                  <input {...bind(id)} {...attributes} />
                  {error(id)}
                </div>
              );
            })}
            <p className="text-sm">Include nearby turns, a gate or sign, or details that help the rider find the exact entrance.</p>
          </fieldset>
        ))}
      </div>
      <button className="button" type="submit" disabled={pending}>{pending ? "Saving…" : "Save order"}</button>
    </form>
  );
}
