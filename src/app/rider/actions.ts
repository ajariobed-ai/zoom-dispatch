"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { activateRider } from "@/lib/rider-invitations";
import { changeRiderJob, checkIn, readRider, withDispatch } from "@/lib/rider-dispatch";

export async function finishInvite(_message: string, form: FormData) {
  let message;
  try {
    message = await activateRider(String(form.get("token") ?? ""), String(form.get("password") ?? ""));
  } catch {
    return "Rider setup is temporarily unavailable. Please try again.";
  }
  if (message) return message;
  redirect("/rider/login");
}

export async function updateRider(command: unknown, jobId?: unknown) {
  const user = await getUser();
  if (!user) return { error: "Sign in to continue." };
  const action = z.enum(["heartbeat","online","offline","decline","accept","picked_up","on_the_way","delivered"]).safeParse(command);
  if (!action.success) return { error: "Choose a rider action." };
  try {
    return await withDispatch(async db => {
      const {rows:[rider]} = await readRider(db,user.id);
      if (!rider) return { error: "Rider access is unavailable." };
      if (["heartbeat","online","offline"].includes(action.data)) {
        await checkIn(db,rider.id,action.data === "heartbeat" ? undefined : action.data === "online");
        return {};
      }
      if (!z.uuid().safeParse(jobId).success || typeof jobId !== "string") return { error: "Choose your current job." };
      const saved = await changeRiderJob(db,rider.id,jobId,action.data);
      return saved ? {} : { error: "This job or offer has changed. Check the latest details." };
    });
  } catch {
    return { error: "Dispatch is temporarily unavailable. Try again." };
  }
}
