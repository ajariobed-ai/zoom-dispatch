import Image from "next/image";
import Link from "next/link";
import scene from "./motorcycle.module.css";
import { Motorcycle } from "./motorcycle";

export function HeroSection() {
  return (
    <section className={scene.journey} aria-labelledby="delivery-heading">
      <div className={scene.frame}>
        <Image className={scene.street} src="/images/ring-road-street.webp" alt="" fill sizes="100vw" priority />
        <div className={scene.opening}>
          <p>Ring Road · Benin City</p>
          <h1 id="delivery-heading">Parcel delivery<br />across <em>Benin City.</em></h1>
        </div>
        <p className={scene.arrival}>From pickup<br />to <em>doorstep.</em></p>
        <Motorcycle />
        <div className={scene.booking}>
          <Link className={scene.primary} href="/send">Send a parcel <span aria-hidden="true">→</span></Link>
          <Link className={scene.secondary} href="/track">Track a parcel</Link>
        </div>
      </div>
    </section>
  );
}
