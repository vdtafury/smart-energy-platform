import { NextResponse } from "next/server";
import {
  basicAuthorization,
  LIVE_SESSION_COOKIE,
  liveSessionCookieOptions,
  readLiveSession,
  sealLiveSession,
  springApiUrl,
} from "@/lib/server/live-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function validateCredentials(username: string, password: string) {
  return fetch(springApiUrl("/api/v1/auth/me"), {
    headers: { Authorization: basicAuthorization(username, password), Accept: "application/json" },
    cache: "no-store",
  });
}

export async function GET() {
  const session = await readLiveSession();
  if (!session) return NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    const backend = await validateCredentials(session.username, session.password);
    if (!backend.ok) {
      const response = NextResponse.json({ message: "Live session expired." }, { status: 401 });
      response.cookies.set(LIVE_SESSION_COOKIE, "", { ...liveSessionCookieOptions, maxAge: 0 });
      return response;
    }
    return NextResponse.json(await backend.json(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ message: "Operational API is unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let credentials: { username?: unknown; password?: unknown };
  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json({ message: "Enter your operational API credentials." }, { status: 400 });
  }
  const username = typeof credentials.username === "string" ? credentials.username.trim() : "";
  const password = typeof credentials.password === "string" ? credentials.password : "";
  if (!username || username.length > 80 || !password || password.length > 200) {
    return NextResponse.json({ message: "Enter a valid username and password." }, { status: 400 });
  }

  try {
    const backend = await validateCredentials(username, password);
    if (!backend.ok) {
      return NextResponse.json({ message: "The operational API rejected these credentials." }, { status: 401 });
    }
    const user = await backend.json();
    const response = NextResponse.json(user, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(
      LIVE_SESSION_COOKIE,
      sealLiveSession(username, password),
      liveSessionCookieOptions,
    );
    return response;
  } catch (error) {
    const configurationError = error instanceof Error && error.message.startsWith("SESSION_SECRET");
    return NextResponse.json({
      message: configurationError
        ? "Live login is not configured. Set SESSION_SECRET and SPRING_API_URL on the website server."
        : "Operational API is unavailable. The simulation remains available.",
    }, { status: 503 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ disconnected: true });
  response.cookies.set(LIVE_SESSION_COOKIE, "", { ...liveSessionCookieOptions, maxAge: 0 });
  return response;
}
