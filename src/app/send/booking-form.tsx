"use client";

import { useActionState, useState } from "react";
import { deliveryPrices, naira } from "@/lib/delivery-prices";
import { submitRequest } from "./actions";

export function BookingForm({ id }: { id: string }) {
  const [category, setCategory] = useState<"ring" | "city">("ring");
  const [error, submit, pending] = useActionState(submitRequest.bind(null, id), "");
  // React resets uncontrolled fields when a form action returns, including validation errors.
  const [values, setValues] = useState<Record<string,string>>({});
  function field(name: string, label: string, max: number, phone = false) {
    return <label className="field" key={name}>{label}
      <input name={name} required type={phone ? "tel" : "text"} minLength={phone ? 10 : 2} maxLength={max}
        value={values[name] ?? ""} onChange={e => setValues({ ...values, [name]: e.target.value })} />
    </label>;
  }
  return <form className="form-card" action={submit}>
    <label className="field">Delivery service<select name="category" value={category} onChange={e => setCategory(e.target.value === "city" ? "city" : "ring")}>
      {(["ring","city"] as const).map(key => <option key={key} value={key}>{deliveryPrices[key].service}</option>)}
    </select></label>
    {(["pickup","dropoff"] as const).map(stop => <fieldset className="field-grid" key={stop}>
      <legend className="font-bold">{stop === "pickup" ? "Pickup" : "Drop-off"}</legend>
      {stop === "dropoff" && field("recipient", "Recipient’s name", 100)}
      {field(stop+".street", "Street and house number", 200)}
      {field(stop+".area", "Area", 100)}
      {field(stop+".landmark", "Nearest landmark", 150)}
      {field(stop+".phone", "Contact phone", 25, true)}
    </fieldset>)}
    {field("parcel","Parcel description",300)}
    <p>If your delivery costs more than the starting price, dispatch will contact you by phone or WhatsApp to agree the fee before assigning a rider.</p>
    <strong aria-live="polite">Starting price {naira(deliveryPrices[category].fee)}</strong>
    {error && <p className="error-summary" role="alert">{error}</p>}
    <button className="button" disabled={pending}>{pending ? "Sending…" : "Request a rider"}</button>
  </form>;
}
