import type { Metadata } from "next";

export const metadata: Metadata = { title: "Enquire" };

export default function EnquirePage() {
  return (
    <section className="wrap simple-page">
      <h1>Contact Zoom Dispatch</h1>
      <p>Call us to ask about delivery, request a quote, or get help with an order. If you have an order code, keep it ready.</p>
      <a className="button" href="tel:+2348038093392">Call 0803 809 3392</a>
      <p className="location">Ring Road, Benin City</p>
    </section>
  );
}
