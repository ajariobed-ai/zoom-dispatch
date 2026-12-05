import { getAuth, getProfile, getUser } from "@/lib/auth";
import { checkIn, readRider, withDispatch } from "@/lib/rider-dispatch";

import { verificationRequired } from "@/lib/verification-email.mjs";

const getEndpoints = new Set(["/api/auth/get-session"]);
const postEndpoints = new Set(["/api/auth/sign-in/email", "/api/auth/sign-up/email", "/api/auth/sign-out"]);
const readOnlyPreview = process.env.NODE_ENV !== "production" && process.env.RIDER_READ_ONLY_PREVIEW === "1";

async function handle(request: Request, allowed: Set<string>) {
  const path = new URL(request.url).pathname;
  if (readOnlyPreview && !((request.method === "GET" && getEndpoints.has(path)) ||
      (request.method === "POST" && ["/api/auth/sign-in/email", "/api/auth/sign-out"].includes(path)))) {
    return new Response(null, { status: 404 });
  }
  if (readOnlyPreview && request.method === "POST" && path === "/api/auth/sign-in/email" &&
      request.headers.get("x-dispatch-profile") !== "rider") {
    return new Response(null, { status: 404 });
  }
  const verificationEndpoint = verificationRequired() && (request.method === "GET"
    ? path === "/api/auth/verify-email" : ["/api/auth/send-verification-email", "/api/auth/request-password-reset", "/api/auth/reset-password"].includes(path));
  if (!allowed.has(path) && !verificationEndpoint) {
    return new Response(null, { status: 404 });
  }
  if (path === "/api/auth/send-verification-email") {
    // Handle resend anonymously, even when the browser holds an old session.
    const headers = new Headers(request.headers);
    headers.delete("cookie");
    request = new Request(request, { headers });
  }
  const signingOut = !readOnlyPreview && path === "/api/auth/sign-out" && await getProfile() === "rider" ? await getUser() : null;
  const response = await getAuth().handler(request);
  if (response.ok && signingOut) {
    await withDispatch(async db => {
      const {rows:[rider]} = await readRider(db,signingOut.id);
      if (rider) await checkIn(db,rider.id,false);
    }).catch(() => {
      // If dispatch is unavailable, the last heartbeat will expire.
    });
  }
  if (verificationRequired() && path === "/api/auth/sign-up/email" && response.ok) {
    response.headers.set("X-Verify-Email", "required");
  }
  if (["/api/auth/send-verification-email", "/api/auth/request-password-reset"].includes(path) && response.status >= 500) {
    // Give the same public response for delivery failures and unknown accounts.
    return Response.json({ status: true });
  }
  return response;
}

export function GET(request: Request) {
  return handle(request, getEndpoints);
}

export function POST(request: Request) {
  return handle(request, postEndpoints);
}
