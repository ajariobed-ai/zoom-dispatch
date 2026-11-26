import { getAuth } from "@/lib/auth";

const getEndpoints = new Set(["/api/auth/get-session"]);
const postEndpoints = new Set(["/api/auth/sign-in/email", "/api/auth/sign-up/email", "/api/auth/sign-out"]);

function handle(request: Request, allowed: Set<string>) {
  if (!allowed.has(new URL(request.url).pathname)) {
    return new Response(null, { status: 404 });
  }
  return getAuth().handler(request);
}

export function GET(request: Request) {
  return handle(request, getEndpoints);
}

export function POST(request: Request) {
  return handle(request, postEndpoints);
}
