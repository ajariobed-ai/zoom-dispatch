"use client";

import { useEffect, useRef } from "react";
import "./stage-guide.css";
import Link from "next/link";

export function TrackingExplainerSection() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const timeline = list.current!;
    const dots = Array.from(timeline.querySelectorAll<HTMLElement>(".guide-dot"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let position = 0;
    let start = 0;
    let target: number | undefined;
    let startedAt = 0;

    function draw(now: number) {
      frame = 0;
      if (motion.matches) {
        delete timeline.dataset.animated;
        target = undefined;
        return;
      }
      const centres = dots.map(dot => {
        const rect = dot.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const end = centres[centres.length - 1] - centres[0];
      // A negative position represents the space before the first milestone.
      const next = Math.min(end, Math.max(-1, window.innerHeight / 2 - centres[0]));
      if (target !== undefined) {
        const elapsed = Math.min(1, (now - startedAt) / 500);
        position = target + (start - target) * (1 - elapsed) ** 3;
      } else {
        position = next;
      }
      if (next !== target) {
        start = position;
        target = next;
        startedAt = now;
      }
      timeline.dataset.animated = "true";
      dots.forEach((dot, index) => {
        const row = dot.parentElement!;
        const distance = position - (centres[index] - centres[0]);
        row.toggleAttribute("data-reached", distance >= 0);
        if (index + 1 < centres.length) {
          const length = centres[index + 1] - centres[index];
          row.style.setProperty("--segment-length", length + "px");
          row.style.setProperty("--segment-fill", String(Math.min(1, Math.max(0, distance / length))));
        }
      });
      if (position !== target) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(timeline);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    schedule();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  const stages = [
    {
      key: "order_received",
      title: "Order Received",
      desc: "Dispatch has logged the parcel, pickup/drop-off addresses, and landmarks into the dispatch ledger.",
      statusType: "Initial stage",
    },
    {
      key: "rider_assigned",
      title: "Rider Assigned",
      desc: "A specific Benin route rider has been dispatched to collect the parcel from the vendor or sender.",
      statusType: "Dispatch progress",
    },
    {
      key: "picked_up",
      title: "Picked Up",
      desc: "The rider has physically verified and collected the package. It is safely in our courier transport.",
      statusType: "In transit",
    },
    {
      key: "on_the_way",
      title: "On the Way",
      desc: "The rider is en route toward the recipient's landmark and destination address in Benin City.",
      statusType: "Out for delivery",
    },
    {
      key: "delivered",
      title: "Delivered",
      desc: "The parcel has been handed over, confirmed with recipient contact, and logged as completed.",
      statusType: "Completed",
    },
  ];

  return (
    <section id="tracking" className="bg-white py-12 sm:py-16" aria-labelledby="standard-tracking-stages">
      <div className="zoom-wrap">
        <div className="mx-auto max-w-3xl">
          <h2 id="standard-tracking-stages" className="scroll-mt-24 text-2xl font-extrabold tracking-tight text-[#102539] sm:text-3xl">
            Standard tracking stages
          </h2>
          <p className="mt-3 text-slate-600">
            Follow the five stages below, or <Link href="/track" className="font-semibold underline">track your parcel</Link> with your order code to see its latest update.
          </p>
          <ol className="stage-guide" aria-labelledby="standard-tracking-stages" ref={list} role="list">
            {stages.map((stage, index) => (
              <li key={stage.key}>
                <span className="guide-dot" aria-hidden="true">{index + 1}</span>
                <h3 className="pt-1 text-xl font-bold leading-8 text-[#102539]">{stage.title}</h3>
                <span className="block text-sm text-slate-600">{stage.statusType}</span>
                <p className="mt-2 max-w-prose text-base leading-6 text-slate-700">{stage.desc}</p>
              </li>
            ))}
          </ol>
          <Link href="/support" className="mt-6 inline-flex min-h-11 items-center font-semibold underline">
            Delivery issue?
          </Link>
        </div>
      </div>
    </section>
  );
}
