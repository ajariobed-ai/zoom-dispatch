"use client";

import { useActionState, useState } from "react";
import { addressAreas, addressSummary, type DispatchAddress } from "@/lib/dispatch";
import { deliveryPrices, naira, parcelPrices, parcelSizes, suggestParcelSize } from "@/lib/delivery-prices";
import { submitRequest } from "./actions";

export function BookingForm({ id, testCheckout, pickupRunId = null, pickupAddress }: {
  id: string;
  testCheckout: boolean;
  pickupRunId?: string | null;
  pickupAddress?: DispatchAddress;
}) {
  const [category, setCategory] = useState<"ring" | "city">("ring");
  const [error, submit, pending] = useActionState(submitRequest.bind(null, id, pickupRunId), "");
  // React resets uncontrolled fields when a form action returns, including validation errors.
  const [values, setValues] = useState<Record<string,string>>(() => {
    const initial: Record<string,string> = {};
    if (pickupAddress?.locationPin) initial["pickup.locationPin"] = pickupAddress.locationPin;
    return initial;
  });
  const [size, setSize] = useState<(typeof parcelSizes)[number] | null>(null);
  const suggestion = suggestParcelSize(values.parcel ?? "");
  const pickupAreaIsListed = pickupAddress ? addressAreas.includes(pickupAddress.area as (typeof addressAreas)[number]) : false;
  const runPickupFields = pickupAddress ? {
    area: pickupAreaIsListed ? pickupAddress.area : "Other area", otherArea: pickupAreaIsListed ? "" : pickupAddress.area,
    street: pickupAddress.street,
    landmark: pickupAddress.landmark, landmarkDescription: pickupAddress.landmarkDescription,
    phone: pickupAddress.phone, locationPin: pickupAddress.locationPin,
  } : null;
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
    {pickupRunId && pickupAddress ? <fieldset className="field-grid">
      <legend className="font-bold">Pickup for this run</legend>
      <p className="whitespace-pre-line">{addressSummary(pickupAddress)}</p>
      {runPickupFields && (["area","otherArea","street","landmark","landmarkDescription","phone"] as const).map(name => (
        <input key={name} type="hidden" name={`pickup.${name}`} value={runPickupFields[name]} />
      ))}
      {field("pickup.locationPin", "Google Maps pin for this pickup", 300)}
    </fieldset> : <fieldset className="field-grid">
      <legend className="font-bold">Pickup</legend>
      {field("pickup.street", "Street and house number", 200)}
      {field("pickup.area", "Area", 100)}
      {field("pickup.landmark", "Nearest landmark", 150)}
      {field("pickup.phone", "Contact phone", 25, true)}
      {field("pickup.locationPin", "Google Maps pin or latitude, longitude", 300)}
    </fieldset>}
    <fieldset className="field-grid">
      <legend className="font-bold">Drop-off</legend>
      {field("recipient", "Recipient’s name", 100)}
      {field("dropoff.street", "Street and house number", 200)}
      {field("dropoff.area", "Area", 100)}
      {field("dropoff.landmark", "Nearest landmark", 150)}
      {field("dropoff.phone", "Contact phone", 25, true)}
      {field("dropoff.locationPin", "Google Maps pin or latitude, longitude", 300)}
    </fieldset>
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
