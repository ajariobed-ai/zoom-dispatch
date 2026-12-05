"use client";

import { useState } from "react";
import { addressAreas, type DispatchAddress } from "@/lib/dispatch";

type AddressFields = {
  area: string;
  otherArea: string;
  street: string;
  landmark: string;
  landmarkDescription: string;
  phone: string;
};

function defaults(address?: DispatchAddress): AddressFields {
  const area = address?.area ?? "";
  const listed = addressAreas.includes(area as (typeof addressAreas)[number]);
  return {
    area: area ? (listed ? area : "Other area") : "",
    otherArea: area && !listed ? area : "",
    street: address?.street ?? "",
    landmark: address?.landmark ?? "",
    landmarkDescription: address?.landmarkDescription ?? "",
    phone: address?.phone ?? "",
  };
}

export function PickupAddressFields({ address }: { address?: DispatchAddress }) {
  const [values,setValues] = useState(() => defaults(address));
  const set = (field: keyof AddressFields, value: string) => setValues(old => ({ ...old, [field]: value }));
  const input = (field: Exclude<keyof AddressFields,"area"|"otherArea">, label: string, maxLength: number, required = false, type = "text") => (
    <div className="field" key={field}>
      <label htmlFor={`pickup.${field}`}>{label}</label>
      <input id={`pickup.${field}`} name={`pickup.${field}`} type={type} maxLength={maxLength} required={required}
        value={values[field]} onChange={event => set(field,event.target.value)} />
    </div>
  );
  return <fieldset className="field-grid">
    <legend className="font-bold">Pickup address</legend>
    <p>Give the rider clear written directions to this pickup. No map pin is needed.</p>
    <div className="field">
      <label htmlFor="pickup.area">Area</label>
      <select id="pickup.area" name="pickup.area" value={values.area} required onChange={event => set("area",event.target.value)}>
        <option value="">Choose an area</option>
        {addressAreas.map(area => <option key={area} value={area}>{area}</option>)}
      </select>
    </div>
    {values.area === "Other area" && <div className="field">
      <label htmlFor="pickup.otherArea">Area name</label>
      <input id="pickup.otherArea" name="pickup.otherArea" maxLength={100} required value={values.otherArea}
        onChange={event => set("otherArea",event.target.value)} />
    </div>}
    {input("street","Street and house number",200,true)}
    {input("landmark","Nearest landmark",150,true)}
    <div className="field">
      <label htmlFor="pickup.landmarkDescription">Detailed directions for the rider</label>
      <textarea id="pickup.landmarkDescription" name="pickup.landmarkDescription" required minLength={10} maxLength={250} rows={3}
        value={values.landmarkDescription} onChange={event => set("landmarkDescription",event.target.value)} />
    </div>
    <p className="text-sm">Include nearby turns, a gate or sign, or details that help the rider find the exact entrance.</p>
    {input("phone","Pickup contact phone",25,true,"tel")}
  </fieldset>;
}
