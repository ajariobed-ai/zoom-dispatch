import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export function paystackTestRequested() {
  return process.env.VERCEL_ENV === "production"
    ? process.env.PAYSTACK_PRODUCTION_TEST_CHECKOUT === "true"
    : process.env.PAYSTACK_TEST_CHECKOUT === "true";
}

export function paystackTestConfig() {
  const secret = process.env.PAYSTACK_TEST_SECRET_KEY?.trim();
  if (!paystackTestRequested() || !secret?.startsWith("sk_test_")) return null;
  try {
    const production = process.env.VERCEL_ENV === "production";
    const origin = new URL((production ? process.env.PAYSTACK_PRODUCTION_TEST_ORIGIN : process.env.BETTER_AUTH_URL) ?? "");
    const localPreview = !production && origin.protocol === "http:" && origin.hostname === "localhost";
    if (origin.protocol !== "https:" && !localPreview) return null;
    return { secret, origin: origin.origin };
  } catch {
    return null;
  }
}

export function paystackCheckoutUrl(value: string) {
  const url = new URL(value);
  if (url.origin !== "https://checkout.paystack.com" || url.username || url.password) {
    throw new Error("Unexpected Paystack checkout address.");
  }
  return url.href;
}

async function paystackRequest(path: string, body?: object) {
  const config = paystackTestConfig();
  if (!config) throw new Error("Paystack test checkout is unavailable.");
  const response = await fetch("https://api.paystack.co/transaction/" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + config.secret, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Paystack request failed.");
  return z.object({ status: z.literal(true), data: z.unknown() }).parse(await response.json()).data;
}

export async function initializePaystack(email: string, price: number, reference: string, checkoutId: string) {
  const config = paystackTestConfig();
  if (!config) throw new Error("Paystack test checkout is unavailable.");
  const statusUrl = config.origin + "/send/checkout/" + checkoutId;
  const data = await paystackRequest("initialize", {
    email, amount: price * 100, currency: "NGN", reference,
    callback_url: statusUrl + "/return",
    metadata: { cancel_action: statusUrl + "?canceled=1" },
  });
  const checkout = z.object({ authorization_url: z.string(), reference: z.literal(reference) }).parse(data);
  return paystackCheckoutUrl(checkout.authorization_url);
}

export async function verifyPaystack(reference: string, price: number) {
  const data = await paystackRequest("verify/" + encodeURIComponent(reference));
  const payment = z.object({
    status: z.string(), reference: z.literal(reference), domain: z.literal("test"),
    currency: z.literal("NGN"), amount: z.literal(price * 100),
  }).parse(data);
  return payment.status;
}

export function authenticPaystackWebhook(body: Buffer, signature: string | null) {
  const config = paystackTestConfig();
  if (!config || !signature || !/^[0-9a-f]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", config.secret).update(body).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}
