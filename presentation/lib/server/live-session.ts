import "server-only";

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

export const LIVE_SESSION_COOKIE = "smart_energy_live_session";
const SESSION_DURATION_SECONDS = 8 * 60 * 60;

type LiveSession = {
  username: string;
  password: string;
  expiresAt: number;
};

function encryptionKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters for live authentication.");
  }
  return createHash("sha256").update(secret).digest();
}

export function sealLiveSession(username: string, password: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const payload = Buffer.from(JSON.stringify({
    username,
    password,
    expiresAt: Date.now() + SESSION_DURATION_SECONDS * 1000,
  } satisfies LiveSession));
  const encrypted = Buffer.concat([cipher.update(payload), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
}

export async function readLiveSession(): Promise<LiveSession | null> {
  const store = await cookies();
  const sealed = store.get(LIVE_SESSION_COOKIE)?.value;
  if (!sealed) return null;
  try {
    const bytes = Buffer.from(sealed, "base64url");
    if (bytes.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), bytes.subarray(0, 12));
    decipher.setAuthTag(bytes.subarray(12, 28));
    const decrypted = Buffer.concat([
      decipher.update(bytes.subarray(28)),
      decipher.final(),
    ]).toString("utf8");
    const session = JSON.parse(decrypted) as LiveSession;
    if (!session.username || !session.password || session.expiresAt <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export const liveSessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DURATION_SECONDS,
};

export function springApiUrl(path: string) {
  if (!path.startsWith("/api/v1/") || path.includes("..")) {
    throw new Error("Invalid operational API path.");
  }
  const base = process.env.SPRING_API_URL ?? "http://127.0.0.1:8080";
  return new URL(path, base).toString();
}

export function basicAuthorization(username: string, password: string) {
  return `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
}
