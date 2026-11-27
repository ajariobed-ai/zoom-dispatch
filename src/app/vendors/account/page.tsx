import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { getVendorApplication, requireVendorAccount } from "@/lib/vendor-account";

export const metadata: Metadata = { title: "Vendor account", robots: { index: false, follow: false } };

const statusLabels = {
  new: "Under review",
  approved: "Approved",
  rejected: "Not approved",
};

export default async function VendorAccountPage() {
  const user = await requireVendorAccount();
  const application = await getVendorApplication(user.id);

  return (
    <section className="wrap form-page form-page-narrow">
      <div className="form-intro">
        <h1>Vendor account</h1>
        <p>{user.email}</p>
      </div>
      <div className="form-card confirmation">
        <h2>Application status</h2>
        {application ? (
          <>
            <p>{application.business_name} · <strong>{statusLabels[application.status]}</strong></p>
            {application.status === "new" && <p>Zoom Dispatch will contact you on the number in your application.</p>}
            {application.status === "approved" && <p>Contact dispatch to arrange your pickups.</p>}
            {application.status === "rejected" && <p>Contact dispatch if you have questions about the decision.</p>}
          </>
        ) : (
          <>
            <p>Submit your business details to apply for vendor pickups.</p>
            <Link className="button" href="/vendors/signup">Continue vendor application</Link>
            <p>Applied before creating an account? Contact dispatch for help with your existing application.</p>
          </>
        )}
        <div className="actions">
          <Link className="text-link" href="/enquire">Contact dispatch</Link>
          <Link className="text-link" href="/send">Send a parcel</Link>
          <Link className="text-link" href="/deliveries">My deliveries</Link>
          <SignOutButton />
        </div>
      </div>
    </section>
  );
}
