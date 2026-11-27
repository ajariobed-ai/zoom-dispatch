"use client";

import Image from "next/image";

const profiles = [
  { id: "client", title: "Client", description: "Send a parcel, request a rider, and track your deliveries." },
  { id: "vendor", title: "Vendor", description: "Arrange recurring pickups and check your business application." },
  { id: "admin", title: "Admin", description: "Review rider requests, manage orders, and resolve delivery issues." },
] as const;

export type Profile = (typeof profiles)[number]["id"];
export type Mode = "sign-in" | "sign-up";

export function ProfilePicker({ mode, selected, onSelect }: {mode: Mode; selected: Profile; onSelect: (p: Profile) => void}) {
  return (
      <fieldset className="mt-6 grid gap-3 sm:mt-9 md:grid-cols-3">
        <legend className="sr-only">Account profile</legend>
        {profiles.map(profile => (
          <label key={profile.id} className="relative cursor-pointer">
            <input type="radio" name="profile" className="peer sr-only" value={profile.id}
              checked={selected === profile.id} onChange={() => onSelect(profile.id)} />
            <span className="relative block h-full min-h-36 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white px-4 pt-4 pb-4 pr-[36%] text-[#102539] peer-checked:border-[#203950] peer-checked:bg-[#f5fadf] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-600 md:min-h-72 md:px-5 md:pb-40">
              <strong className="block text-xl">{profile.title}</strong>
              <span className="mt-1 block text-sm leading-relaxed text-slate-700">{mode === "sign-up" && profile.id === "admin"
                ? "Already have admin access? Sign in to the dispatch desk." : profile.description}</span>
              <Image src={`/images/profile-${profile.id}.webp`} alt="" width={200} height={200} unoptimized
                className="pointer-events-none absolute right-2 bottom-0 h-24 w-[32%] object-contain object-bottom md:h-36 md:w-3/4" />
              <span aria-hidden="true" className={`absolute top-3 right-3 grid size-6 place-items-center rounded-full border text-sm font-bold ${selected === profile.id ? "border-[#102539] bg-[#102539] text-[#d7f36a]" : "border-slate-300 bg-white"}`}>{selected === profile.id ? "✓" : ""}</span>
            </span>
          </label>
        ))}
      </fieldset>
  );
}
