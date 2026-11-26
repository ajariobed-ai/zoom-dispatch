import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";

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
      autoSignIn: false,
      minPasswordLength: 12,
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path !== "/sign-up/email" || allowProvisioning) return;
        const email = context.body?.email;
        if (typeof email === "string" && email.trim().toLowerCase() === process.env.OWNER_EMAIL?.trim().toLowerCase()) {
          throw new APIError("BAD_REQUEST", { message: "This address cannot be used to create a vendor account." });
        }
      }),
    },
    session: { expiresIn: 8 * 60 * 60 },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": { window: 60, max: 6 },
        "/sign-up/email": { window: 60, max: 5 },
      },
    },
  });
}
