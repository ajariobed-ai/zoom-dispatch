import Link from "next/link";

export const metadata = { title: "Sign up" };

export default function Signup() {
  return <section className="wrap form-page form-page-narrow">
    <div className="form-intro"><h1>Create an account</h1><p>Choose how you want to use Zoom Dispatch.</p></div>
    <div className="form-card">
      <Link className="button" href="/customers/signup">Customer — send a parcel</Link>
      <Link className="text-link" href="/vendors/signup">Vendor — arrange recurring pickups</Link>
      <Link className="text-link" href="/sign-in">Already registered? Sign in</Link>
    </div>
  </section>;
}
