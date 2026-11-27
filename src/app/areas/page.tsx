import { DispatchContact } from "@/components/dispatch-contact";

export const metadata = {
  title: "Delivery areas in Benin City",
  description: "Find pickup and drop-off landmarks across six Benin City delivery areas and contact Zoom Dispatch to confirm your route.",
};

const zones = [
  {
    name: "Ring Road Hub & Central Core",
    landmarks: "Ring Road Roundabout, Oba Market, Akpakpava, Mission Road, Forestry",
    highlight: true,
  },
  {
    name: "GRA & Airport Corridor",
    landmarks: "GRA 1st & 2nd East Circular, Airport Road, Boundary Road, Ugbor",
    highlight: false,
  },
  {
    name: "Ugbowo & UNIBEN Axis",
    landmarks: "University of Benin Main Gate, Ugbowo Campus, Uselu Market, Egor",
    highlight: false,
  },
  {
    name: "New Benin & Ikpoba Corridor",
    landmarks: "New Benin Market, Upper Mission, Ikpoba Hill, Ramat Park, Aduwawa",
    highlight: false,
  },
  {
    name: "Sakponba & St. Saviour",
    landmarks: "Sakponba Road, Upper Sakponba, St. Saviour Road, Third Circular",
    highlight: false,
  },
  {
    name: "Ekenwan & Evbuotubu Axis",
    landmarks: "Ekenwan Road, Evbuotubu Junction, Dumez, UNIBEN Ekenwan Campus",
    highlight: false,
  },
];

export default function DeliveryAreasPage() {
  return (
    <section className="wrap py-12 sm:py-16" aria-labelledby="areas-heading">
      <h1 id="areas-heading" className="text-4xl font-extrabold sm:text-5xl">Delivery areas in Benin City</h1>
      <p className="mt-3 mb-8 max-w-2xl text-slate-700">
        Include a nearby landmark for both your pickup and drop-off addresses so your rider can find each stop.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {zones.map(zone => (
          <article key={zone.name} className={zone.highlight
            ? "rounded-xl border border-[#102539] bg-[#102539] p-5 text-white"
            : "rounded-xl border border-slate-200 bg-white p-5 text-slate-800"}>
            <h2 className="mb-2 text-xl font-bold">{zone.name}</h2>
            <p>{zone.landmarks}</p>
          </article>
        ))}
      </div>
      <section className="owner-card mt-8" aria-labelledby="confirm-route">
        <h2 id="confirm-route" className="text-xl font-bold">Unsure about your street?</h2>
        <p className="my-2">Call or message dispatch to confirm your pickup and drop-off before booking.</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2"><DispatchContact /></div>
      </section>
    </section>
  );
}
