export function verificationRequired() {
  return process.env.REQUIRE_VERIFIED_EMAIL === "true";
}

export async function sendVerificationEmail({ user, url }) {
  const inbox = process.env.VERIFICATION_TEST_INBOX?.trim().toLowerCase();
  if (process.env.VERCEL_ENV === "preview" && !inbox) {
    throw new Error("Configure the preview verification inbox.");
  }
  if (inbox && user.email.toLowerCase() !== inbox) return;

  const link = new URL(url).href;
  const escaped = link.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const subject = "Verify your Zoom Dispatch email";
  const text = `Verify your email to log in to Zoom Dispatch. This link expires in one hour.\n\n${link}\n\nIf you didn't request this, you can ignore this email.`;
  const html = `<h1>Verify your Zoom Dispatch email</h1><p>Confirm your address to log in. This link expires in one hour.</p><p><a href="${escaped}">Verify my email</a></p><p>If you didn’t request this, you can ignore this email.</p>`;

  const provider = process.env.VERIFICATION_EMAIL_PROVIDER || "resend";
  if (provider === "brevo") {
    const { BREVO_SMTP_USER: userName, BREVO_SMTP_KEY: pass, BREVO_SENDER_EMAIL: address } = process.env;
    if (!userName || !pass || !address) throw new Error("Brevo SMTP is not configured.");
    const { default: nodemailer } = await import("nodemailer");
    const transport = nodemailer.createTransport({
      host: "smtp-relay.brevo.com", port: 587, requireTLS: true,
      connectionTimeout: 10000, socketTimeout: 20000,
      auth: { user: userName, pass },
    });
    await transport.sendMail({ from: { name: "Zoom Dispatch", address }, to: user.email, subject, text, html });
    return;
  }
  if (provider !== "resend") throw new Error("Unknown verification email provider.");
  const { RESEND_API_KEY: key, RESEND_FROM: from } = process.env;
  if (!key || !from) throw new Error("Resend verification email delivery is not configured.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [user.email], subject, text, html }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Resend delivery failed (HTTP " + response.status + ").");
}
