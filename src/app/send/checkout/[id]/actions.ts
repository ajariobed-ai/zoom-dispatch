"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { checkPayment, getCheckout, openCheckout } from "@/lib/parcel-checkout";
import { paystackTestConfig } from "@/lib/paystack";

export async function updateCheckout(id: string, form: FormData) {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=send");
  if (!z.uuid().safeParse(id).success || !paystackTestConfig()) notFound();
  const checkout = await getCheckout(id, user.id);
  if (!checkout) notFound();
  if (checkout.booking_id) redirect("/deliveries");
  const path = "/send/checkout/" + id;
  const command = form.get("command");
  let result = "pending";
  let destination: string | undefined;
  try {
    if (checkout.reference && (command === "check" || checkout.can_resume)) {
      result = await checkPayment(checkout.reference, user.id, id);
    }
    if (result === "paid") destination = "/deliveries";
    else if (command === "resume") destination = await openCheckout(id, user.id, user.email);
  } catch {
    result = "unavailable";
  }
  redirect(destination ?? `${path}?result=${result}`);
}
