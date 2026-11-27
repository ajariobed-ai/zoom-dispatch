import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { OwnerPagination, OwnerShell, readPage } from "../owner-shell";
import { listCustomers } from "./data";

export const metadata = { title: "Customers", robots: { index: false } };

export default async function Customers({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireOwner();
  const page = readPage((await searchParams).page);
  const customers = await listCustomers((page - 1) * 25);
  return <OwnerShell active="/owner/customers">
    <h1>Customers</h1>
    <div className="owner-list">{customers.slice(0, 25).map(customer =>
      <article className="owner-card" key={customer.id}>
        <h2><Link className="text-link" href={`/owner/customers/${customer.id}`}>{customer.name}</Link></h2>
        <p>{customer.email}</p>
      </article>
    )}</div>
    {!customers.length && <p>No customers on this page.</p>}
    <OwnerPagination route="/owner/customers" page={page} hasNext={customers.length > 25} />
  </OwnerShell>;
}
