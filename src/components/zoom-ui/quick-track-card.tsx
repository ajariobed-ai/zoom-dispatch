import Link from "next/link";

export function QuickTrackCard() {
  return (
    <div className="zh-track-box">
      <h2 className="text-base font-bold text-[#d7f36a]">Need a delivery update?</h2>
      <p className="mt-1 mb-3 text-sm text-slate-300">
        Online tracking is coming soon. Have your order code ready when you call.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/track" className="zh-btn zh-btn-primary">Tracking information</Link>
        <a href="tel:+2348038093392" className="text-sm font-semibold text-[#d7f36a] underline">
          0803 809 3392
        </a>
      </div>
    </div>
  );
}
