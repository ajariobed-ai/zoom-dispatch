import { DispatchContact } from "@/components/dispatch-contact";
import Link from "next/link";

export function QuickTrackCard() {
  return (
    <div className="zh-track-box">
      <h2 className="text-base font-bold text-[#d7f36a]">Need a delivery update?</h2>
      <p className="mt-1 mb-3 text-sm text-slate-300">
        Have your order code ready to check the latest recorded delivery stage.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/track" className="zh-btn zh-btn-primary">Track an order</Link>
        <DispatchContact className="text-sm font-semibold text-[#d7f36a] underline" />
      </div>
    </div>
  );
}
