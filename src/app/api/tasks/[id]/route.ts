import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { requireSession } from "@/lib/auth";

const patchSchema = z.object({
  title: z.string().trim().min(1).max(240).optional(),
  description: z.string().max(4000).optional(),
  status: z.enum(["inbox", "active", "completed", "cancelled"]).optional()
}).refine(v => Object.keys(v).length > 0);

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid task update." }, { status: 400 });
  const [updated] = await db.update(tasks).set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(tasks.id, id), eq(tasks.userId, session.userId), isNull(tasks.deletedAt))).returning();
  if (!updated) return NextResponse.json({ error: "Task not found." }, { status: 404 });
  return NextResponse.json({ task: updated });
}

export async function DELETE(_request: Request, context: Context) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
  const [deleted] = await db.update(tasks).set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(tasks.id, id), eq(tasks.userId, session.userId), isNull(tasks.deletedAt))).returning({ id: tasks.id });
  if (!deleted) return NextResponse.json({ error: "Task not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
