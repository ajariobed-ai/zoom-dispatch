import { z } from "zod";
import { getOwner } from "@/lib/auth";
import { manageDispatch, withDispatch } from "@/lib/rider-dispatch";

const commandSchema = z.object({
  command: z.enum(["ready","retry","withdraw","assign"]),
  rider: z.uuid().or(z.literal("")),
  fee: z.number().int().positive().nullable(),
});

export async function POST(request: Request, { params }: {params:Promise<{id:string}>}) {
  if (request.headers.get("sec-fetch-site") === "cross-site" ||
    request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return Response.json({ message: "Send the dispatch request from the owner dashboard." }, { status:400 });
  }
  if (!await getOwner()) return Response.json({ message: "Sign in as owner to manage dispatch." }, { status:403 });
  const {id} = await params;
  const command = commandSchema.safeParse(await request.json().catch(() => null));
  if (!z.uuid().safeParse(id).success || !command.success || (command.data.command === "assign" && !command.data.rider)) {
    return Response.json({ message: "Choose a dispatch action and a rider if required." }, { status:400 });
  }
  try {
    const {command:action,rider,fee} = command.data;
    const message = await withDispatch(db => manageDispatch(db,id,action,rider,fee));
    return Response.json({message}, {status:message ? 409 : 200});
  } catch {
    return Response.json({ message: "Dispatch couldn’t be updated. Try again." }, { status:503 });
  }
}
