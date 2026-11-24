import "./zoom-homepage.css";
import { HeroSection } from "./hero-section";
import { TrustStrip } from "./trust-strip";
import { ServicesSection } from "./services-section";
import { HowItWorksSection } from "./how-it-works-section";
import { CoverageSection } from "./coverage-section";
import { TrackingExplainerSection } from "./tracking-explainer-section";
import { FaqSection } from "./faq-section";
import { VendorCtaSection } from "./vendor-cta-section";
import { ContactStripSection } from "./contact-strip-section";
import { MobileStickyBar } from "./mobile-sticky-bar";

export function HomepageView() {
  return (
    <div className="zoom-home">
      <HeroSection />
      <TrustStrip />
      <ServicesSection />
      <HowItWorksSection />
      <CoverageSection />
      <TrackingExplainerSection />
      <FaqSection />
      <VendorCtaSection />
      <ContactStripSection />
      <MobileStickyBar />
    </div>
  );
}
