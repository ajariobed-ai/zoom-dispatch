import { AccountArrival, type AccountQuery } from "@/components/account-arrival";
import type { Metadata } from "next";
import { HomepageView } from "@/components/zoom-ui";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.BETTER_AUTH_URL || "http://localhost:3000",
  ),
  title: { absolute: "Zoom Dispatch | Local Parcel Deliveries in Benin City" },
  description:
    "Parcel pickup and delivery for businesses and customers in Benin City, with dispatch support from Ring Road.",
  openGraph: {
    title: "Zoom Dispatch | Local Parcel Deliveries in Benin City",
    description: "Arrange a parcel pickup, track a delivery, or contact dispatch in Benin City.",
    siteName: "Zoom Dispatch",
    type: "website",
    url: "/",
    images: [{ url: "/images/hero.webp", alt: "A parcel courier in Benin City" }],
  },
  twitter: { card: "summary_large_image" },
};

export default async function HomePage({ searchParams }: { searchParams: Promise<AccountQuery> }) {
  return <><HomepageView /><AccountArrival query={await searchParams} /></>;
}
