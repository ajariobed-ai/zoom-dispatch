import { FaqSection } from "@/components/zoom-ui/faq-section";
import { paystackTestRequested } from "@/lib/paystack";

export const metadata = {
  title: "Frequently asked questions",
  description: "Find answers about parcel preparation, landmarks, vendor pickups, payments, and changes to your delivery.",
};

export default function FaqPage() {
  const testCheckout = paystackTestRequested();
  return <FaqSection testCheckout={testCheckout} productionTestCheckout={testCheckout && process.env.VERCEL_ENV === "production"} />;
}
