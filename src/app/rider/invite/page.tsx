import { InviteForm } from "./invite-form";

export const metadata = {
  title: "Set up rider access", robots: { index:false, follow:false }, referrer:"no-referrer" as const,
};

export default function RiderInvite() {
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro"><h1>Set up rider access</h1><p>Choose a password to activate your rider account.</p></div>
    <InviteForm />
  </section>;
}
