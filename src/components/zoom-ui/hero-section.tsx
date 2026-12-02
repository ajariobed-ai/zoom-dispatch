import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="zh-hero" aria-labelledby="hero-heading">
      <div className="zh-hero-photo">
        <Image
          src="/images/hero.webp"
          alt="A parcel courier preparing for a pickup in Benin City"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 48rem) 60vw, 100vw"
          className="object-cover object-top"
        />
      </div>
      <div className="zoom-wrap zh-hero-content">
        <span className="zh-badge zh-badge-lime">
          <span className="zh-badge-dot" aria-hidden="true" />
          Ring Road · Benin City
        </span>
        <h1 id="hero-heading" className="zh-hero-title">
          Fast, dependable parcel dispatch in <span>Benin City</span>.
        </h1>
        <p className="zh-hero-subtitle">
          Doorstep deliveries and scheduled vendor pickups built around the
          Benin landmarks you know, with phone support when you need a delivery update.
        </p>
        <div className="zh-hero-actions">
          <Link className="zh-btn zh-btn-primary" href="/send">Send a parcel</Link>
          <Link className="zh-btn zh-btn-secondary" href="/track">Track a parcel</Link>
        </div>
      </div>
    </section>
  );
}
