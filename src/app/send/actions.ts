"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getProfile, getUser } from "@/lib/auth";
import { getVendorApplication } from "@/lib/vendor-account";
import { bookParcel, withBookingTransaction, type ParcelBooking } from "@/lib/book-parcel";
import { addressSchema } from "@/lib/dispatch";
import { parcelPrices, parcelSizes } from "@/lib/delivery-prices";
import { openCheckout, saveCheckout } from "@/lib/parcel-checkout";
import { paystackTestConfig, paystackTestRequested } from "@/lib/paystack";

export async function submitRequest(id: string, pickupRunId: string | null, _state: string, form: FormData) {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=send");
  const profile = await getProfile();
  if (profile === "rider" || profile === "rider-disabled") redirect("/rider");
  if (pickupRunId && (profile !== "vendor" || !z.uuid().safeParse(pickupRunId).success)) {
    return "That pickup run is not available for this account.";
  }
  if (pickupRunId && (await getVendorApplication(user.id))?.status !== "approved") {
    return "An approved vendor account is required to add deliveries to this run.";
  }
  const address = (stop: string) => {
    const runPickup = stop === "pickup" && pickupRunId !== null;
    return addressSchema.safeParse({
      area: runPickup ? form.get("pickup.area") : "Other area",
      otherArea: runPickup ? form.get("pickup.otherArea") ?? "" : form.get(stop+".area"),
      street: form.get(stop+".street"), landmark: form.get(stop+".landmark"), phone: form.get(stop+".phone"),
      landmarkDescription: runPickup ? form.get("pickup.landmarkDescription") ?? "" : "",
      locationPin: runPickup ? form.get("pickup.locationPin") ?? "" : "",
    });
  };
  const pickup = address("pickup"), dropoff = address("dropoff");
  const details = z.object({id:z.uuid(), category:z.enum(["ring","city"]), recipient:z.string().trim().min(2).max(100),
    parcel:z.string().trim().min(2).max(300)}).safeParse({id, category:form.get("category"), recipient:form.get("recipient"), parcel:form.get("parcel")});
  if (!pickup.success) return "Pickup: " + pickup.error.issues[0].message;
  if (!dropoff.success) return "Drop-off: " + dropoff.error.issues[0].message;
  if (!details.success) return "Check your delivery service, recipient name and parcel description.";
  const size = z.enum(parcelSizes).safeParse(form.get("size"));
  if (!size.success) return "Choose Small or Large to confirm your parcel size.";
  const { category, recipient, parcel } = details.data;
  const booking: ParcelBooking = {
    id, user_id: user.id, category, price: parcelPrices[size.data].fee,
    pickup: pickup.data, dropoff: dropoff.data, recipient, parcel,
    vendor_pickup_run_id: pickupRunId,
  };
  if ((profile === "client" || profile === "vendor") && paystackTestRequested()) {
    if (!paystackTestConfig()) return "Test checkout is unavailable. Please try again later.";
    try {
      await saveCheckout(booking);
    } catch {
      return "We couldn’t save your checkout. Please try again.";
    }
    let destination: string;
    try {
      destination = await openCheckout(id, user.id, user.email);
    } catch {
      destination = `/send/checkout/${id}?result=unavailable`;
    }
    redirect(destination);
  }
  const retryMessage = "We couldn’t save your booking and tracking code. Please try again.";
  try {
    await withBookingTransaction(connection => bookParcel(connection, booking));
  } catch {
    return retryMessage;
  }
  revalidatePath("/deliveries");
  if (pickupRunId) {
    revalidatePath("/vendors/pickups");
    revalidatePath(`/vendors/pickups/runs/${pickupRunId}`);
    revalidatePath("/vendors/orders");
  }
  if (profile === "client") revalidatePath("/clients/account");
  revalidatePath("/owner");
  revalidatePath("/owner/orders");
  revalidatePath("/owner/customers/" + user.id);
  redirect("/deliveries");
}
