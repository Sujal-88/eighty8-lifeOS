import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createSession } from "@/lib/auth";

const schema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200)
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid credentials." }, { status: 400 });

  const email = process.env.OWNER_EMAIL;
  const hash = process.env.OWNER_PASSWORD_HASH;
  if (!email || !hash) return NextResponse.json({ error: "Owner authentication is not configured." }, { status: 503 });

  const valid = parsed.data.email.toLowerCase() === email.toLowerCase()
    && await bcrypt.compare(parsed.data.password, hash);
  if (!valid) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });

  await createSession();
  return NextResponse.json({ ok: true });
}
