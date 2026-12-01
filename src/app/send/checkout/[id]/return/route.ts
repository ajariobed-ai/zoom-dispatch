import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { checkPayment, getCheckout } from "@/lib/parcel-checkout";
import { paystackTestConfig } from "@/lib/paystack";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=send");
  const { id } = await params;
  if (!paystackTestConfig() || !z.uuid().safeParse(id).success) notFound();
  const checkout = await getCheckout(id, user.id);
  if (!checkout) notFound();
  if (checkout.booking_id) redirect("/deliveries");
  const reference = new URL(request.url).searchParams.get("reference");
  const path = "/send/checkout/" + id;
  if (!reference || !z.uuid().safeParse(reference).success) redirect(path);
  let result: string;
  try {
    result = await checkPayment(reference, user.id, id);
  } catch {
    result = "unavailable";
  }
  if (result === "paid") redirect("/deliveries");
  redirect(result === "unknown" ? path : `${path}?result=${result}`);
}
