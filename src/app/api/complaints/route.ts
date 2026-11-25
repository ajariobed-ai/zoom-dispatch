import { submitComplaint } from "@/app/enquire/submit";

const maxFormBytes = 1024 * 1024;

function error(message: string, status: number) {
  return Response.json({ status: "error", message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return error("Open the complaint form from Zoom Dispatch and try again.", 403);
  }
  const contentType = request.headers.get("content-type");
  if (!contentType?.toLowerCase().startsWith("multipart/form-data;") || !request.body) {
    return error("Submit the complaint using the enquiry form.", 400);
  }
  if (Number(request.headers.get("content-length")) > maxFormBytes) {
    return error("The upload is too large. Choose a photo no larger than 750 KiB.", 413);
  }

  let form: FormData;
  try {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxFormBytes) {
        await reader.cancel();
        return error("The upload is too large. Choose a photo no larger than 750 KiB.", 413);
      }
      chunks.push(value);
    }
    form = await new Response(new Uint8Array(Buffer.concat(chunks, size)), {
      headers: { "Content-Type": contentType },
    }).formData();
  } catch {
    return error("The form couldn’t be read. Please try again.", 400);
  }

  const result = await submitComplaint(form);
  return Response.json(result, {
    status: result.status === "saved" ? 201 : 400,
    headers: { "Cache-Control": "no-store" },
  });
}
