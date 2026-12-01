import { AccountPopupProvider } from "@/components/account-popup";
import { HeaderNavigation } from "@/components/header-navigation";
import { getProfile, getUser } from "@/lib/auth";
import { DispatchContact } from "@/components/dispatch-contact";
import { DispatchEmail } from "@/components/dispatch-email";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DispatchChat } from "@/components/dispatch-chat";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Zoom Dispatch | Deliveries in Benin City", template: "%s | Zoom Dispatch" },
  description: "Parcel pickup and delivery for businesses and customers in Benin City.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [user, profile] = await Promise.all([getUser(), getProfile()]);

  return (
    <html lang="en">
      <body>
        <AccountPopupProvider>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header">
          <div className="wrap header-inner">
            <Link className="wordmark" href="/" aria-label="Zoom Dispatch home">
              <Image
                src="/images/zoom-dispatch-speed-z.webp"
                alt=""
                width={32}
                height={32}
                unoptimized
                className="mr-2 size-8 shrink-0 rounded-full ring-1 ring-slate-500 max-[32rem]:mr-1.5 max-[32rem]:size-7"
              />
              Zoom<span>Dispatch</span>
            </Link>
            <HeaderNavigation signedIn={Boolean(user)} client={profile === "client"} vendor={profile === "vendor"}
              rider={profile === "rider" || profile === "rider-disabled"} />
          </div>
        </header>
        <main id="main-content">{children}</main>
        <footer className="site-footer">
          <div className="wrap footer-inner">
            <div>
              <strong>Zoom Dispatch</strong>
              <p>Ring Road, Benin City</p>
              <p>Include a nearby landmark for pickup and drop-off.</p>
            </div>
            <nav className="footer-links" aria-label="Footer">
              <Link href="/track">Track a parcel</Link>
              <Link href="/support">Delivery support</Link>
              <DispatchContact />
              <DispatchEmail />
            </nav>
          </div>
        </footer>
        <DispatchChat webchatUrl={process.env.NEXT_PUBLIC_BOTPRESS_WEBCHAT_URL} />
        </AccountPopupProvider>
      </body>
    </html>
  );
}
