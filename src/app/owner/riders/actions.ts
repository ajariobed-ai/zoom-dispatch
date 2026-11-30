"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { disableRider, inviteRider } from "@/lib/rider-invitations";
import { setClientPilot, withDispatch } from "@/lib/rider-dispatch";

export async function updateClientPilot(_message: string, form: FormData) {
  await requireOwner();
  const command = form.get("pilot");
  if (command !== "enable" && command !== "pause") return "Choose a pilot setting.";
  try {
    await withDispatch(db => setClientPilot(db,command === "enable"));
    revalidatePath("/owner/riders");
    revalidatePath("/owner/orders");
    return "";
  } catch {
    return "The pilot setting couldn’t be saved. Try again.";
  }
}

export async function updateRoster(id: string | null, _message: string, form: FormData) {
  await requireOwner();
  if (id && !z.uuid().safeParse(id).success) return "Choose a rider from the roster.";
  try {
    let message: string;
    if (id && form.get("command") === "disable") {
      await disableRider(id);
      message = "Rider access disabled.";
    } else {
      message = await inviteRider(id,String(form.get("name") ?? "").trim(),String(form.get("email") ?? "").trim().toLowerCase());
    }
    revalidatePath("/owner/riders");
    revalidatePath("/owner/orders");
    return message;
  } catch {
    return "The roster couldn’t be updated. Try again.";
  }
}
