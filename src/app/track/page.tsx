import type { Metadata } from "next";
import { TrackingForm } from "./tracking-form";

export const metadata: Metadata = { title: "Order tracking" };

export default function TrackingPage() {
  return (
    <section className="wrap form-page form-page-narrow">
      <div className="form-intro">
        <h1>Track an order</h1>
        <p>Enter the code from Zoom Dispatch to see your delivery’s latest recorded stage.</p>
      </div>
      <TrackingForm />
    </section>
  );
}
