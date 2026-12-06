import Link from "next/link";

const sections = [
  ["/owner", "Overview"],
  ["/owner/customers", "Customers"],
  ["/owner/vendors", "Vendors"],
  ["/owner/vendor-pickups", "Vendor pickups"],
  ["/owner/orders", "Orders"],
  ["/owner/riders", "Riders"],
  ["/owner/complaints", "Complaints"],
] as const;

export function OwnerShell({ active, children }: { active: (typeof sections)[number][0]; children: React.ReactNode }) {
  return (
    <section className="wrap owner-workspace">
      <div className="owner-toolbar">
        <nav className="owner-nav" aria-label="Owner workspace">
          {sections.map(([href, label]) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>{label}</Link>)}
        </nav>
      </div>
      {children}
    </section>
  );
}

export const readPage = (page?: string | string[]) =>
  typeof page === "string" && /^[1-9]\d{0,6}$/.test(page) ? Number(page) : 1;

export function OwnerPagination({ route, page, hasNext, group }: { route: string; page: number; hasNext: boolean; group?: string }) {
  if (page === 1 && !hasNext) return null;
  const pageHref = (value: number) => {
    const query = new URLSearchParams({ page: String(value) });
    if (group) query.set("group", group);
    return `${route}?${query}`;
  };
  return (
    <nav className="owner-actions" aria-label="List pagination">
      {page > 1 && <Link className="text-link" href={pageHref(page - 1)}>Previous</Link>}
      <span>Page {page}</span>
      {hasNext && <Link className="text-link" href={pageHref(page + 1)}>Next</Link>}
    </nav>
  );
}

const nigeriaDate = new Intl.DateTimeFormat("en-NG", {
  timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short",
});

export function OwnerDate({ value }: { value: Date }) {
  return <time dateTime={value.toISOString()}>{nigeriaDate.format(value)}</time>;
}
