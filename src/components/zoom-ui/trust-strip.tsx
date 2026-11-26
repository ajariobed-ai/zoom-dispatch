import { DispatchContact } from "@/components/dispatch-contact";
export function TrustStrip() {
  const points = [
    {
      title: "Ring Road Central Hub",
      desc: "The Zoom Dispatch team is based on Ring Road in Benin City.",
      icon: (
        <svg className="w-5 h-5 text-[#d7f36a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: "Landmark-Based Routing",
      desc: "Share a recognizable landmark at each stop to help the rider find it.",
      icon: (
        <svg className="w-5 h-5 text-[#d7f36a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      ),
    },
    {
      title: "Milestone Transparency",
      desc: "Ask dispatch about the latest stage of your delivery.",
      icon: (
        <svg className="w-5 h-5 text-[#d7f36a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Direct Phone Support",
      desc: <>For route help or delivery updates, contact dispatch. <DispatchContact /></>,
      icon: (
        <svg className="w-5 h-5 text-[#d7f36a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="bg-[#102539] border-b border-[#23425f] text-white py-6">
      <div className="zoom-wrap">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {points.map((pt, i) => (
            <div key={i} className="flex items-start gap-3 p-2">
              <div className="p-2 rounded-lg bg-[#193652] shrink-0 border border-slate-700/60">
                {pt.icon}
              </div>
              <div>
                <h2 className="font-bold text-sm text-white mb-0.5">{pt.title}</h2>
                <p className="text-xs text-slate-300 leading-relaxed">{pt.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
