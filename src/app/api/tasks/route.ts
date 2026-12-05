import { NextResponse } from "next/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { requireSession } from "@/lib/auth";

const validDate = z.string().refine((value) => {
  const parts = value.split("-");
  if (
    parts.length !== 3 ||
    parts[0].length !== 4 ||
    parts[1].length !== 2 ||
    parts[2].length !== 2
  ) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, "Expected a valid YYYY-MM-DD date.");

const createSchema = z.object({
  title: z.string().trim().min(1).max(240),
  description: z.string().max(4000).optional().default(""),
  dimensionId: z.string().uuid().nullable().optional(),
  importance: z.number().int().min(1).max(5).nullable().optional(),
  urgency: z.number().int().min(1).max(5).nullable().optional(),
  goalContribution: z.number().int().min(1).max(5).nullable().optional(),
  delayRisk: z.number().int().min(1).max(5).nullable().optional(),
  estimatedMinutes: z.number().int().min(5).max(1440).nullable().optional(),
  energyLevel: z.enum(["low", "medium", "high"]).nullable().optional(),
  deadline: validDate.nullable().optional(),
  deadlineSource: z.enum(["user_provided", "not_provided"]).optional().default("not_provided"),
  isFixedTime: z.boolean().optional().default(false),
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
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the task details and try again." }, { status: 400 });
  }

  const [created] = await db.insert(tasks).values({
    userId: session.userId,
    title: parsed.data.title,
    description: parsed.data.description,
    dimensionId: parsed.data.dimensionId ?? null,
    importance: parsed.data.importance ?? null,
    urgency: parsed.data.urgency ?? null,
    goalContribution: parsed.data.goalContribution ?? null,
    delayRisk: parsed.data.delayRisk ?? null,
    estimatedMinutes: parsed.data.estimatedMinutes ?? null,
    energyLevel: parsed.data.energyLevel ?? null,
    deadline: parsed.data.deadline ?? null,
    deadlineSource: parsed.data.deadlineSource,
    isFixedTime: parsed.data.isFixedTime,
    status: "inbox",
    source: "web",
  }).returning();

  return NextResponse.json({ task: created }, { status: 201 });
}
