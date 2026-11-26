import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";

const sections = [
  ["/owner", "Overview"],
  ["/owner/requests", "New customer requests"],
  ["/owner/vendors", "Vendors"],
  ["/owner/orders", "Orders"],
  ["/owner/complaints", "Complaints"],
] as const;

export function OwnerShell({ active, children }: { active: (typeof sections)[number][0]; children: React.ReactNode }) {
  return (
    <section className="wrap owner-workspace">
      <div className="owner-toolbar">
        <nav className="owner-nav" aria-label="Owner workspace">
          {sections.map(([href, label]) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>{label}</Link>)}
        </nav>
        <SignOutButton />
      </div>
      {children}
    </section>
  );
}

export const readPage = (page?: string | string[]) =>
  typeof page === "string" && /^[1-9]\d{0,6}$/.test(page) ? Number(page) : 1;

export function OwnerPagination({ route, page, hasNext }: { route: string; page: number; hasNext: boolean }) {
  if (page === 1 && !hasNext) return null;
  return (
    <nav className="owner-actions" aria-label="List pagination">
      {page > 1 && <Link className="text-link" href={`${route}?page=${page - 1}`}>Previous</Link>}
      <span>Page {page}</span>
      {hasNext && <Link className="text-link" href={`${route}?page=${page + 1}`}>Next</Link>}
    </nav>
  );
}

const nigeriaDate = new Intl.DateTimeFormat("en-NG", {
  timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short",
});

export function OwnerDate({ value }: { value: Date }) {
  return <time dateTime={value.toISOString()}>{nigeriaDate.format(value)}</time>;
}
