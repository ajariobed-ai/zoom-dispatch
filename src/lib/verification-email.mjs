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
  let endpoint, headers, body;
  if (provider === "brevo") {
    const { BREVO_API_KEY: key, BREVO_SENDER_EMAIL: email } = process.env;
    if (!key || !email) throw new Error("Brevo verification email delivery is not configured.");
    endpoint = "https://api.brevo.com/v3/smtp/email";
    headers = { "api-key": key };
    body = { sender: { name: "Zoom Dispatch", email }, to: [{ email: user.email }], subject, textContent: text, htmlContent: html };
  } else if (provider === "resend") {
    const { RESEND_API_KEY: key, RESEND_FROM: from } = process.env;
    if (!key || !from) throw new Error("Resend verification email delivery is not configured.");
    endpoint = "https://api.resend.com/emails";
    headers = { Authorization: `Bearer ${key}` };
    body = { from, to: [user.email], subject, text, html };
  } else {
    throw new Error("Unknown verification email provider.");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`${provider} delivery failed (HTTP ${response.status}).`);
}
