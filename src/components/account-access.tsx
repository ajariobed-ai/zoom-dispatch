"use client";
import Link from "next/link";
import { useState } from "react";
import { ProfilePicker, type Mode, type Profile } from "./profile-picker";
import { AccountAuthForm } from "./account-auth-form";
import "./account-access.css";

export function AccountAccess({initialMode, initialProfile, booking, created}: {initialMode: Mode; initialProfile?: Profile; booking: boolean; created: boolean}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [profile, setProfile] = useState<Profile>(initialProfile ?? "client");
  const [form, setForm] = useState(Boolean(initialProfile));
  const [registered, setRegistered] = useState(created);
  const name = profile === "client" ? "Client" : "Vendor";
  return <section>
    <div className="account-access-switch" role="group" aria-label="Account access">
      {(["sign-in","sign-up"] as const).map(item => <Link key={item} aria-current={mode===item?"page":undefined} href={"/account-access?mode="+item+(booking?"&next=send":"")+(profile?"&profile="+profile:"")}>{item==="sign-in"?"Login":"Sign up"}</Link>)}
    </div>
    <h1 className="mt-5 text-2xl font-bold">{form ? name+(mode==="sign-in"?" login":" sign-up") : "Choose your profile"}</h1>
    {registered && <p role="status">Your account is ready. Log in to continue.</p>}
    {form ? <><AccountAuthForm key={profile+mode} mode={mode} selectedProfile={profile} accountType={profile==="client"?"customer":"vendor"} next={booking?"send":undefined} onChoose={()=>setForm(false)} onRegistered={()=>{setMode("sign-in");setRegistered(true)}}/><button type="button" className="account-page-back" onClick={()=>setForm(false)}>Back to profiles</button></>
    : <><ProfilePicker selected={profile} onSelect={setProfile}/><button className="button mt-5" onClick={()=>setForm(true)}>{mode==="sign-in"?"Log in":"Sign up"} as {name}</button></>}
  </section>;
}
