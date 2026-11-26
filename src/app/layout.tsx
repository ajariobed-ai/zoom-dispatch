import type { Metadata } from "next";
import Link from "next/link";
import { DispatchChat } from "@/components/dispatch-chat";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Zoom Dispatch | Deliveries in Benin City", template: "%s | Zoom Dispatch" },
  description: "Parcel pickup and delivery for businesses and customers in Benin City.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header">
          <div className="wrap header-inner">
            <Link className="wordmark" href="/" aria-label="Zoom Dispatch home">
              <span className="wordmark-icon" aria-hidden="true">Z</span> Zoom<span>Dispatch</span>
            </Link>
            <nav aria-label="Main navigation">
              <Link href="/#services">Services</Link>
              <Link href="/track">Track</Link>
              <Link href="/enquire">Enquire</Link>
            </nav>
            <nav className="header-account" aria-label="Account">
              <Link href="/sign-in">Sign in</Link>
              <Link className="header-signup" href="/vendors/signup">Sign up</Link>
            </nav>
          </div>
        </header>
        <main id="main-content">{children}</main>
        <footer className="site-footer">
          <div className="wrap footer-inner">
            <div><strong>Zoom Dispatch</strong><p>Ring Road, Benin City</p></div>
            <div className="footer-links">
              <a href="tel:+2348038093392">0803 809 3392</a>
            </div>
          </div>
        </footer>
        <DispatchChat webchatUrl={process.env.NEXT_PUBLIC_BOTPRESS_WEBCHAT_URL} />
      </body>
    </html>
  );
}
