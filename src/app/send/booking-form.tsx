"use client";

import { useActionState, useState } from "react";
import { deliveryPrices, naira, parcelPrices, parcelSizes, suggestParcelSize } from "@/lib/delivery-prices";
import { submitRequest } from "./actions";

export function BookingForm({ id, testCheckout }: {
  id: string;
  testCheckout: boolean;
}) {
  const [category, setCategory] = useState<"ring" | "city">("ring");
  const [error, submit, pending] = useActionState(submitRequest.bind(null, id), "");
  // React resets uncontrolled fields when a form action returns, including validation errors.
  const [values, setValues] = useState<Record<string,string>>({});
  const [size, setSize] = useState<(typeof parcelSizes)[number] | null>(null);
  const suggestion = suggestParcelSize(values.parcel ?? "");
  function field(name: string, label: string, max: number, phone = false) {
    return <label className="field" key={name}>{label}
      <input name={name} required type={phone ? "tel" : "text"} minLength={phone ? 10 : 2} maxLength={max}
        value={values[name] ?? ""} onChange={e => {
          setValues({ ...values, [name]: e.target.value });
          if (name === "parcel") setSize(null);
        }} />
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
    <fieldset className="my-4 grid gap-2" aria-describedby="parcel-quote">
      <legend className="font-bold">Confirm parcel size</legend>
      {parcelSizes.map(option => <label key={option} className="flex min-h-11 cursor-pointer items-start gap-2">
        <input className="mt-1" type="radio" name="size" value={option} checked={size === option} required
          onChange={() => setSize(option)} />
        <span><strong>{parcelPrices[option].label} · {naira(parcelPrices[option].fee)}</strong>
          <span className="block text-sm font-normal text-slate-700">{parcelPrices[option].example}</span>
        </span>
      </label>)}
    </fieldset>
    <p id="parcel-quote" aria-live="polite" aria-atomic="true">
      {size ? <strong>Price: {naira(parcelPrices[size].fee)}</strong>
        : suggestion ? `Suggested size: ${parcelPrices[suggestion].label}. Please confirm your parcel size.`
          : "Choose a parcel size to see the price."}
    </p>
    {error && <p className="error-summary" role="alert">{error}</p>}
    <button className="button" disabled={pending}>
      {pending ? "Sending…" : testCheckout ? "Continue to test payment" : "Request a rider"}
    </button>
  </form>;
}
