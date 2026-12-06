"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AccountEntry, useAccountPopupOpen } from "./account-popup";
import { ThemeToggle } from "./theme-toggle";
import "./header-navigation.css";

const publicLinks = [
  ["/pricing", "Pricing", "Pricing"],
  ["/areas", "Areas", "Areas"],
  ["/track", "Track", "Track a parcel"],
  ["/faq", "FAQ", "FAQ"],
] as const;

const vendorLinks = [
  ["/vendors/pickups", "Pickups", "Pickups"],
  ["/vendors/orders", "Orders", "Orders"],
  ["/send", "Request", "Request"],
  ["/support", "Help", "Help"],
] as const;

const clientLinks = [
  ["/deliveries", "Orders", "Orders"],
  ["/send", "Request", "Request"],
  ["/support", "Help", "Help"],
] as const;

const riderLinks = [["/rider", "Rider portal", "Rider portal"]] as const;

const publicContentPaths = new Set(["/pricing", "/areas", "/track", "/faq", "/support", "/send"]);

export function HeaderNavigation({ signedIn, client, vendor, rider }: { signedIn: boolean; client: boolean; vendor: boolean; rider: boolean }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const accountPopupOpen = useAccountPopupOpen();
  const vendorDashboardPage = pathname === "/vendors/orders" || pathname.startsWith("/vendors/orders/")
    || pathname === "/vendors/pickups" || pathname.startsWith("/vendors/pickups/");
  const deliveriesPage = pathname === "/deliveries" || pathname.startsWith("/deliveries/");
  const clientOrdersPage = deliveriesPage;
  const vendorOrdersOrPickupsPage = vendor && (
    pathname === "/deliveries" ||
    pathname === "/send/batch" ||
    pathname === "/vendors/orders" || pathname.startsWith("/vendors/orders/") ||
    pathname === "/vendors/pickups" || pathname.startsWith("/vendors/pickups/")
  );
  const showHome = (publicContentPaths.has(pathname) || vendorDashboardPage || clientOrdersPage || vendorOrdersOrPickupsPage) && !accountPopupOpen;
  const homeHref = vendorDashboardPage || (vendor && deliveriesPage) ? "/vendors/account"
    : deliveriesPage || (signedIn && client) ? "/clients/account"
    : signedIn && vendor ? "/vendors/account" : "/";
  const links = rider ? riderLinks : vendor ? vendorLinks : client ? clientLinks : publicLinks;
  const section = vendor && (pathname === "/deliveries" || pathname.startsWith("/vendors/orders/")) ? "/vendors/orders"
    : vendor && (pathname === "/send/batch" || pathname.startsWith("/vendors/pickups")) ? "/vendors/pickups"
    : vendor && pathname === "/vendors/signup" ? "/vendors/account"
    : client && pathname.startsWith("/deliveries/") ? "/deliveries" : pathname;

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (event.target instanceof Node && !toggle.current?.contains(event.target) && !panel.current?.contains(event.target)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }
    const desktop = matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    window.addEventListener("popstate", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("popstate", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return <>
    <button ref={toggle} type="button" className="mobile-menu-toggle" aria-expanded={open}
      aria-controls="header-navigation" onClick={() => setOpen(!open)}>
      <span aria-hidden="true">{open ? "✕" : "☰"}</span> {open ? "Close" : "Menu"}
    </button>
    <ThemeToggle />
    <div ref={panel} id="header-navigation" className="header-navigation" data-open={open}>
      <nav aria-label="Main navigation">
        {showHome && <Link href={homeHref} onClick={() => setOpen(false)} aria-current={pathname === homeHref ? "page" : undefined}>Home</Link>}
        {links.map(([href, desktop, mobile]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            aria-current={(vendor || client || rider) && section === href ? pathname === href ? "page" : "location" : undefined}>
            <span className="nav-short-label">{desktop}</span><span className="nav-full-label">{mobile}</span>
          </Link>
        ))}
        {signedIn && !client && !vendor && !rider && (
          <Link className="whitespace-nowrap" href="/deliveries" onClick={() => setOpen(false)}>
            My deliveries
          </Link>
        )}
      </nav>
    </div>
    <nav className="header-account" aria-label="Account">
      <AccountEntry signedIn={signedIn} />
    </nav>
  </>;
}
