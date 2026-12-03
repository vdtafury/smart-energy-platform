import { NextResponse } from "next/server";
import {
  basicAuthorization,
  readLiveSession,
  springApiUrl,
} from "@/lib/server/live-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: RouteContext) {
  const session = await readLiveSession();
  if (!session) return NextResponse.json({ message: "Live authentication required." }, { status: 401 });

  const { path } = await context.params;
  if (!path.length || path.some((segment) => !segment || segment === "." || segment === "..")) {
    return NextResponse.json({ message: "Invalid operational API path." }, { status: 400 });
  }
  const incomingUrl = new URL(request.url);
  const target = springApiUrl(`/api/v1/${path.map(encodeURIComponent).join("/")}`);
  const targetUrl = new URL(target);
  targetUrl.search = incomingUrl.search;

  const method = request.method.toUpperCase();
  const body = method === "GET" || method === "HEAD" ? undefined : await request.text();
  try {
    const backend = await fetch(targetUrl, {
      method,
      body,
      headers: {
        Authorization: basicAuthorization(session.username, session.password),
        Accept: request.headers.get("accept") ?? "application/json",
        ...(body !== undefined ? { "Content-Type": request.headers.get("content-type") ?? "application/json" } : {}),
        "X-Correlation-Id": request.headers.get("x-correlation-id") ?? crypto.randomUUID(),
      },
      cache: "no-store",
      redirect: "manual",
      signal: request.signal,
    });
    return new Response(backend.body, {
      status: backend.status,
      headers: {
        "Content-Type": backend.headers.get("content-type") ?? "application/json",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return NextResponse.json({ message: "Operational API connection failed." }, { status: 503 });
  }
}

export { proxy as DELETE, proxy as GET, proxy as PATCH, proxy as POST, proxy as PUT };
