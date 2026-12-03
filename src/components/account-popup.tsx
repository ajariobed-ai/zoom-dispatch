"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SignOutButton } from "./sign-out-button";
import { ProfilePicker, type Profile, type Mode } from "./profile-picker";
import { AccountAuthForm } from "./account-auth-form";
import "./account-popup.css";

type Options = { mode: Mode; profile?: Profile; booking?: boolean; created?: boolean };
const PopupContext = createContext<((options: Options, trigger: HTMLElement | null) => void) | null>(null);
const PopupVisibilityContext = createContext(false);

export function useAccountPopupOpen() {
  return useContext(PopupVisibilityContext);
}

export function AccountTrigger({ children, className, mode = "sign-in", profile, booking }: Partial<Options> & {children: ReactNode; className?: string}) {
  const open = useContext(PopupContext);
  return <button type="button" className={className} aria-haspopup="dialog" onClick={e => open?.({mode, profile, booking}, e.currentTarget)}>{children}</button>;
}

export function AccountEntry({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  return signedIn ? <SignOutButton />
    : <AccountTrigger className="header-signup min-h-11" booking={path === "/send"}>Sign up / Login</AccountTrigger>;
}

export function OpenAccountOnArrival({ mode, profile, booking, created }: Options) {
  const open = useContext(PopupContext);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("account")) return;
    open?.({mode, profile, booking, created}, document.querySelector(".header-account button"));
    for (const key of ["account","profile","created","next"]) url.searchParams.delete(key);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [mode, profile, booking, created, open]);
  return null;
}

export function AccountPopupProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<Options | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [open] = useState(() => (value: Options, element: HTMLElement | null) => {
    trigger.current = element;
    setOptions(value);
  });
  return <PopupVisibilityContext.Provider value={Boolean(options)}>
    <PopupContext.Provider value={open}>{children}
      {options && <Popup initial={options} onClose={() => {
      setOptions(null);
      const target = trigger.current?.getClientRects().length
        ? trigger.current : document.querySelector<HTMLElement>(".mobile-menu-toggle");
      target?.focus({preventScroll:true});
      }} />}
    </PopupContext.Provider>
  </PopupVisibilityContext.Provider>;
}

function Popup({ initial, onClose }: {initial: Options; onClose: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [mode, setMode] = useState<Mode>(initial.mode);
  const [profile, setProfile] = useState<Profile>(initial.profile ?? "client");
  const [form, setForm] = useState(Boolean(initial.profile));
  const [created, setCreated] = useState(Boolean(initial.created));
  const name = {client:"Client",vendor:"Vendor"}[profile];

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const viewport = window.visualViewport;
    function fit() {
      if (!viewport) return;
      el.style.setProperty("--visible-height", viewport.height + "px");
      el.style.setProperty("--keyboard-gap", Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + "px");
    }
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
    };
  }, []);
  useEffect(() => { title.current?.focus({preventScroll:true}); }, [form, mode]);
  function choose() { setForm(false); setCreated(false); }
  return <dialog ref={dialog} className="account-popup" aria-labelledby="account-title" onClose={onClose}>
    <div className="account-popup-inner">
      <div className="flex items-center justify-between gap-3">
        <div className="account-switch" role="group" aria-label="Account access">
          {(["sign-in","sign-up"] as const).map(m => <button type="button" key={m} aria-pressed={m === mode}
            onClick={() => { setMode(m); choose(); }}>{m === "sign-in" ? "Login" : "Sign up"}</button>)}
        </div>
        <button type="button" className="account-close" onClick={() => dialog.current?.close()}>Close</button>
      </div>
      <h2 id="account-title" ref={title} tabIndex={-1} className="mt-5 text-2xl font-bold">{form ? name + (mode === "sign-in" ? " login" : " sign-up") : "Choose your profile"}</h2>
      {form ? <>
        {created && <p role="status">Your account is ready. Log in to continue.</p>}
        <AccountAuthForm key={profile + mode} mode={mode} selectedProfile={profile}
          accountType={profile === "client" ? "customer" : "vendor"} next={initial.booking ? "send" : undefined}
          onChoose={choose} onRegistered={() => {setCreated(true); setMode("sign-in");}} />
        <button type="button" className="text-link mt-3" onClick={choose}>Back</button>
      </> : <>
        <ProfilePicker selected={profile} onSelect={setProfile} />
        <button className="button mt-5" onClick={() => setForm(true)}>
          {mode === "sign-in" ? "Log in" : "Sign up"} as {name}
        </button>
      </>}
    </div>
  </dialog>;
}
