import type { Metadata } from "next";
import { HomepageView } from "@/components/zoom-ui";

export const metadata: Metadata = {
  title: { absolute: "Zoom Dispatch | Local Parcel Deliveries in Benin City" },
  description:
    "Parcel pickup and delivery for businesses and customers in Benin City, with dispatch support from Ring Road.",
};

export default function HomePage() {
  return <HomepageView />;
}
