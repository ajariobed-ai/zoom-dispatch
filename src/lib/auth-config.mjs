import { getAccountProfile } from "./account-profile.mjs";
import { verificationRequired, sendVerificationEmail, sendAccountResetEmail } from "./verification-email.mjs";
import { z } from "zod";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";

export function createAuth(database, { allowProvisioning = false } = {}) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Set BETTER_AUTH_SECRET to at least 32 characters.");

  return betterAuth({
    database,
    secret,
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    user: {
      additionalFields: {
        accountType: {
          type: ["vendor", "customer"],
          required: false,
          validator: { input: z.enum(["vendor", "customer"]) },
        },
      },
    },
    appName: "Zoom Dispatch",
    emailVerification: verificationRequired() ? {
      expiresIn: 3600,
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail,
      beforeEmailVerification: async (user) => {
        await database.query('DELETE FROM "session" WHERE "userId" = $1', [user.id]);
      },
    } : undefined,
    emailAndPassword: {
      requireEmailVerification: verificationRequired(),
      enabled: true,
      autoSignIn: false,
      resetPasswordTokenExpiresIn: 30 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async (data) => {
        if (!data.user.emailVerified) return;
        const profile = await getAccountProfile(database, data.user.id);
        if (profile === "client" || profile === "vendor") {
          await sendAccountResetEmail(data, profile);
        }
      },
      minPasswordLength: 12,
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session, context) => {
            const selected = context?.headers?.get("x-dispatch-profile");
            const profile = await getAccountProfile(database, session.userId);
            if (!selected || profile === "rider-disabled" || selected !== profile) {
              throw new APIError("FORBIDDEN", { code: "PROFILE_MISMATCH", message: "Choose the profile registered to this account." });
            }
          },
        },
      },
      user: {
        create: {
          before: async (user) => {
            const name = user.name.trim();
            if ((!allowProvisioning && user.email.toLowerCase() === process.env.OWNER_EMAIL?.trim().toLowerCase()) ||
              name.length < 2 || name.length > 100) {
              throw new APIError("BAD_REQUEST", { message: "Check the account details and try again." });
            }
            return { data: { name } };
          },
        },
      },
    },
    session: { expiresIn: 8 * 60 * 60 },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": { window: 60, max: 6 },
        "/request-password-reset": { window: 60, max: 2 },
        "/reset-password": { window: 60, max: 5 },
        "/send-verification-email": { window: 60, max: 2 },
        "/sign-up/email": { window: 60, max: 5 },
      },
    },
  });
}
