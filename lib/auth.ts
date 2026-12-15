import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "host_session";

function digest(value: string): string {
  return createHash("sha256").update(`christmas-party:${value}`).digest("hex");
}

function expected(): string | null {
  const password = process.env.HOST_PASSWORD;
  return password ? digest(password) : null;
}

export function checkPassword(password: string): boolean {
  const want = expected();
  if (!want) return false;
  const got = digest(password);
  return timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

export async function isHost(): Promise<boolean> {
  const want = expected();
  const got = (await cookies()).get(COOKIE)?.value;
  if (!want || !got || got.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

export async function startHostSession(): Promise<void> {
  (await cookies()).set(COOKIE, expected()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function endHostSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
