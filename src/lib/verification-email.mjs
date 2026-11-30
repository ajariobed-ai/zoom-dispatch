export function verificationRequired() {
  return process.env.REQUIRE_VERIFIED_EMAIL === "true";
}

export async function sendVerificationEmail({ user, url }) {
  return sendAccountEmail(user.email, url, false);
}

export function sendAccountResetEmail({ user, token, url }, profile) {
  const link = new URL("/reset-password", process.env.BETTER_AUTH_URL);
  link.searchParams.set("profile", profile);
  const callback = new URL(url).searchParams.get("callbackURL");
  if (callback === "/reset-password?next=send") link.searchParams.set("next", "send");
  link.hash = new URLSearchParams({ token }).toString();
  return sendAccountEmail(user.email, link.href, true);
}

export function sendRiderInvitation(recipient, url) {
  return sendAccountEmail(recipient, url, false, true);
}

async function sendAccountEmail(recipient, url, reset, invite = false) {
  const inbox = process.env.VERIFICATION_TEST_INBOX?.trim().toLowerCase();
  if (process.env.VERCEL_ENV === "preview" && !inbox) {
    throw new Error("Configure the preview verification inbox.");
  }
  if (inbox && recipient.toLowerCase() !== inbox) {
    if (invite) throw new Error("Use the configured preview inbox for rider invitations.");
    return;
  }

  const link = new URL(url).href;
  const escaped = link.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const subject = invite ? "Your Zoom Dispatch rider invitation" : reset ? "Reset your Zoom Dispatch password" : "Verify your Zoom Dispatch email";
  const message = invite ? "Choose a password for your Zoom Dispatch rider account. This invitation expires in 24 hours." : reset ? "Choose a new password for your Zoom Dispatch account. This link expires in 30 minutes." : "Confirm your address to log in. This link expires in one hour.";
  const text = `${message}\n\n${link}\n\nIf you didn't request this, you can ignore this email.`;
  const html = `<h1>${subject}</h1><p>${message}</p><p><a href="${escaped}">${invite ? "Set up rider access" : reset ? "Reset my password" : "Verify my email"}</a></p><p>If you didn’t request this, you can ignore this email.</p>`;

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
    await transport.sendMail({ from: { name: "Zoom Dispatch", address }, to: recipient, subject, text, html });
    return;
  }
  if (provider !== "resend") throw new Error("Unknown verification email provider.");
  const { RESEND_API_KEY: key, RESEND_FROM: from } = process.env;
  if (!key || !from) throw new Error("Resend verification email delivery is not configured.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [recipient], subject, text, html }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Resend delivery failed (HTTP " + response.status + ").");
}
