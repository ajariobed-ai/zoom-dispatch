import { betterAuth } from "better-auth";

export function createAuth(database, { allowProvisioning = false } = {}) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Set BETTER_AUTH_SECRET to at least 32 characters.");

  return betterAuth({
    database,
    secret,
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    appName: "Zoom Dispatch",
    emailAndPassword: {
      enabled: true,
      disableSignUp: !allowProvisioning,
      autoSignIn: false,
      minPasswordLength: 12,
    },
    session: { expiresIn: 8 * 60 * 60 },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: { "/sign-in/email": { window: 60, max: 6 } },
    },
  });
}
