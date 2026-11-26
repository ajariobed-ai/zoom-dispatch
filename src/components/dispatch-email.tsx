export function DispatchEmail() {
  const address = process.env.DISPATCH_SUPPORT_EMAIL?.trim() ||
    (process.env.VERCEL_ENV === "preview" ? "support@example.com" : "");

  return address ? <a className="underline" href={`mailto:${address}`}>{address}</a> : null;
}
