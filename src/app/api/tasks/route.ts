import { NextResponse } from "next/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { requireSession } from "@/lib/auth";

const createSchema = z.object({
  title: z.string().trim().min(1).max(240),
  description: z.string().max(4000).optional().default(""),
  dimensionId: z.string().uuid().nullable().optional()
});

export async function GET() {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const rows = await db.select().from(tasks)
    .where(and(eq(tasks.userId, session.userId), isNull(tasks.deletedAt)))
    .orderBy(desc(tasks.createdAt)).limit(200);
  return NextResponse.json({ tasks: rows });
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please provide a task title." }, { status: 400 });

  const [created] = await db.insert(tasks).values({
    userId: session.userId,
    title: parsed.data.title,
    description: parsed.data.description,
    dimensionId: parsed.data.dimensionId ?? null,
    status: "inbox",
    source: "web"
  }).returning();
  return NextResponse.json({ task: created }, { status: 201 });
}
