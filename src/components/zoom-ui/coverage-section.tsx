import Link from "next/link";

export function CoverageSection() {
  const zones = [
    {
      name: "Ring Road Hub & Central Core",
      landmarks: "Ring Road Roundabout, Oba Market, Akpakpava, Mission Road, Forestry",
      status: "Direct Dispatch Hub",
      highlight: true,
    },
    {
      name: "GRA & Airport Corridor",
      landmarks: "GRA 1st & 2nd East Circular, Airport Road, Boundary Road, Ugbor",
      status: "Example area",
      highlight: false,
    },
    {
      name: "Ugbowo & UNIBEN Axis",
      landmarks: "University of Benin Main Gate, Ugbowo Campus, Uselu Market, Egor",
      status: "Example area",
      highlight: false,
    },
    {
      name: "New Benin & Ikpoba Corridor",
      landmarks: "New Benin Market, Upper Mission, Ikpoba Hill, Ramat Park, Aduwawa",
      status: "Example area",
      highlight: false,
    },
    {
      name: "Sakponba & St. Saviour",
      landmarks: "Sakponba Road, Upper Sakponba, St. Saviour Road, Third Circular",
      status: "Example area",
      highlight: false,
    },
    {
      name: "Ekenwan & Evbuotubu Axis",
      landmarks: "Ekenwan Road, Evbuotubu Junction, Dumez, UNIBEN Ekenwan Campus",
      status: "Example area",
      highlight: false,
    },
  ];

  return (
    <section id="coverage" className="py-12 sm:py-16 bg-[#f6f8fa]" aria-labelledby="coverage-heading">
      <div className="zoom-wrap">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#102539] mb-1.5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#102539]" />
            Coverage Across Benin City
          </p>
          <h2 id="coverage-heading" className="text-2xl sm:text-3xl font-extrabold text-[#102539] tracking-tight">
            Where we pick up and deliver in Benin City
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            Zoom Dispatch operates in Benin City from Ring Road. The examples below show how to describe a pickup or drop-off area.
          </p>
        </div>

        {/* Demo Notice Banner as required by README */}
        <div className="zh-callout-demo mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="font-bold uppercase tracking-wider text-[11px] block text-amber-900 mb-0.5">
              Example locations
            </span>
            <p className="text-xs text-amber-950">
              Call dispatch to confirm coverage for your pickup and drop-off before booking.
            </p>
          </div>
          <a
            href="tel:+2348038093392"
            className="text-xs font-bold text-amber-900 hover:text-amber-950 underline whitespace-nowrap shrink-0"
          >
            Call 0803 809 3392 to verify
          </a>
        </div>

        {/* Zone Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {zones.map((zone, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border ${
                zone.highlight
                  ? "bg-[#102539] text-white border-[#1c3a57] shadow-md"
                  : "bg-white text-slate-800 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    zone.highlight
                      ? "bg-[#d7f36a] text-[#102539]"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {zone.status}
                </span>
                <span className={`text-[11px] font-mono ${zone.highlight ? "text-[#d7f36a]" : "text-slate-400"}`}>
                  Zone {idx + 1}
                </span>
              </div>

              <h3 className={`text-base font-bold mb-1.5 ${zone.highlight ? "text-white" : "text-[#102539]"}`}>
                {zone.name}
              </h3>

              <div className="text-xs space-y-1">
                <p className={zone.highlight ? "text-slate-300" : "text-slate-500"}>
                  <strong className={zone.highlight ? "text-slate-200" : "text-slate-700"}>Landmarks: </strong>
                  {zone.landmarks}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Action Link */}
        <div className="mt-8 p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-[#102539]">Not sure if your pickup or drop-off street is covered?</h4>
            <p className="text-xs text-slate-600">Ask the dispatch desk about coverage and rates for your route.</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/enquire" className="zh-btn zh-btn-outline-dark text-xs py-2 px-4">
              Ask About Your Area
            </Link>
            <a href="tel:+2348038093392" className="text-xs font-bold text-[#102539] hover:underline">
              Call 0803 809 3392
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
