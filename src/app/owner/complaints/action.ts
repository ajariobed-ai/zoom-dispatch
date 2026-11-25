"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function resolveComplaint(id: string): Promise<{ message?: string }> {
  await requireOwner();
  if (!z.uuid().safeParse(id).success) return { message: "This complaint is unavailable." };
  try {
    const updated = await getDatabase().query(
      "UPDATE complaints SET status = 'resolved' WHERE id = $1 AND status = 'open'",
      [id],
    );
    revalidatePath("/owner");
    revalidatePath("/owner/complaints");
    return updated.rowCount === 1 ? {} : { message: "This complaint has already been resolved or is unavailable." };
  } catch {
    return { message: "The complaint couldn’t be updated. Please try again." };
  }
}
