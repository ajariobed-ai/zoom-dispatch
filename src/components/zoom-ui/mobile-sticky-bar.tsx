import Link from "next/link";

export function MobileStickyBar() {
  return (
    <aside className="zh-mobile-bar" aria-label="Mobile quick actions">
      <div className="grid grid-cols-3 gap-2 items-center">
        <a
          href="tel:+2348038093392"
          className="flex flex-col items-center justify-center py-1.5 px-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 active:scale-95 transition-transform"
          aria-label="Call Zoom Dispatch"
        >
          <svg className="w-4 h-4 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <span className="text-[11px] font-bold">Call Us</span>
        </a>

        <Link
          href="/track"
          className="flex flex-col items-center justify-center py-1.5 px-1 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-200 active:scale-95 transition-transform"
          aria-label="Track parcel"
        >
          <svg className="w-4 h-4 mb-0.5 text-[#d7f36a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="text-[11px] font-bold">Track</span>
        </Link>

        <Link
          href="/vendors/signup"
          className="flex flex-col items-center justify-center py-1.5 px-1 rounded-lg bg-[#d7f36a] text-[#0b1b2b] font-extrabold active:scale-95 transition-transform shadow-md"
          aria-label="Vendor sign-up"
        >
          <svg className="w-4 h-4 mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
          <span className="text-[11px] font-black">Vendor Sign-up</span>
        </Link>
      </div>
    </aside>
  );
}
