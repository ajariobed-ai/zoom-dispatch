import "./zoom-homepage.css";
import { HeroSection } from "./hero-section";
import { ServicesSection } from "./services-section";
import { HowItWorksSection } from "./how-it-works-section";
import { TrackingExplainerSection } from "./tracking-explainer-section";
import { VendorCtaSection } from "./vendor-cta-section";

export function HomepageView() {
  return (
    <div className="zoom-home">
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <TrackingExplainerSection />
      <VendorCtaSection />
    </div>
  );
}
