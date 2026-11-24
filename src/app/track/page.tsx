import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Order tracking" };

export default function TrackingPage() {
  return (
    <section className="wrap simple-page">
      <h1>Track an order</h1>
      <p>Online tracking is coming soon. To check a delivery now, contact Zoom Dispatch with your order code.</p>
      <Link className="button" href="/enquire">Contact dispatch</Link>
    </section>
  );
}
