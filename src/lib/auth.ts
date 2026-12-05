import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";

const COOKIE = "e88_lifeos_session";
const secret = () => {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters.");
  return new TextEncoder().encode(value);
};
export type Session = { userId: string; email: string };

export async function createSession() {
  const userId = process.env.OWNER_USER_ID;
  const email = process.env.OWNER_EMAIL;
  if (!userId || !email) throw new Error("Owner identity is not configured.");
  const token = await new SignJWT({ email }).setProtectedHeader({ alg: "HS256" })
    .setSubject(userId).setIssuedAt().setExpirationTime("7d").sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export async function clearSession() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}
export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || !payload.email || payload.sub !== process.env.OWNER_USER_ID) return null;
    return { userId: payload.sub, email: String(payload.email) };
  } catch { return null; }
}
export async function requireSession(): Promise<Session | NextResponse> {
  const session = await getSession();
  return session ?? NextResponse.json({ error: "Unauthorized." }, { status: 401 });
}
