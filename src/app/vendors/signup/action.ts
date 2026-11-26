"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { getDatabase } from "@/lib/db";
import { requireVendorAccount } from "@/lib/vendor-account";

const vendorSchema = z.object({
  businessName: z.string().trim().min(2, "Enter your business name.").max(100),
  ownerName: z.string().trim().min(2, "Enter your name.").max(100),
  phone: z.string().trim().transform((value) => value.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter a phone number with 10 to 15 digits.")),
  instagram: z.string().trim().regex(/^@?[A-Za-z0-9._]{1,30}$|^$/, "Enter a valid Instagram handle.")
    .transform((value) => value ? `@${value.replace(/^@/, "")}` : null),
  pickupArea: z.string().trim().min(2, "Enter your pickup area.").max(100),
  weeklyDeliveries: z.string().trim().regex(/^\d{1,7}$/, "Enter a whole number of deliveries, including zero.").transform(Number),
});

export type VendorFormState = {
  status: "idle" | "invalid" | "failed";
  errors?: Partial<Record<keyof z.input<typeof vendorSchema>, string[]>>;
};

export async function submitVendor(
  _previous: VendorFormState,
  formData: FormData,
): Promise<VendorFormState> {
  const user = await requireVendorAccount();
  const fields = Object.keys(vendorSchema.shape);
  const result = vendorSchema.safeParse(Object.fromEntries(fields.map((field) => [field, formData.get(field)])));
  if (!result.success) return { status: "invalid", errors: z.flattenError(result.error).fieldErrors };

  const { businessName, ownerName, phone, instagram, pickupArea, weeklyDeliveries } = result.data;
  try {
    await getDatabase().query(
      `INSERT INTO vendors (account_user_id, business_name, owner_name, phone, instagram, pickup_area, weekly_deliveries)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (account_user_id) DO NOTHING`,
      [user.id, businessName, ownerName, phone, instagram, pickupArea, weeklyDeliveries],
    );
  } catch {
    console.error("Zoom Dispatch could not save a vendor application.");
    return { status: "failed" };
  }
  redirect("/vendors/account");
}
