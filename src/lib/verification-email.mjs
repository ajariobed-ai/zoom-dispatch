export function verificationRequired() {
  return process.env.REQUIRE_VERIFIED_EMAIL === "true";
}

export async function sendVerificationEmail({ user, url }) {
  const { RESEND_API_KEY: key, RESEND_FROM: from, VERIFICATION_TEST_INBOX: inbox } = process.env;
  if (process.env.VERCEL_ENV === "preview" && !inbox) {
    throw new Error("Configure the preview verification inbox.");
  }
  if (inbox && user.email.toLowerCase() !== inbox.trim().toLowerCase()) return;
  if (!key || !from) throw new Error("Verification email delivery is not configured.");

  const link = new URL(url).href;
  const escaped = link.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to: [user.email], subject: "Verify your Zoom Dispatch email",
      text: `Verify your email to log in to Zoom Dispatch. This link expires in one hour.\n\n${link}\n\nIf you didn't request this, you can ignore this email.`,
      html: `<h1>Verify your Zoom Dispatch email</h1><p>Confirm your address to log in. This link expires in one hour.</p><p><a href="${escaped}">Verify my email</a></p><p>If you didn’t request this, you can ignore this email.</p>`,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Resend delivery failed (HTTP ${response.status}).`);
}
