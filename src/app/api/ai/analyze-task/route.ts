import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { lifeDimensions, userPreferences } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import {
  AiNotConfiguredError,
  AiProviderError,
  analyzeTaskText,
} from "@/lib/ai/task-analysis";

export const runtime = "nodejs";

const requestSchema = z.object({
  text: z.string().trim().min(3).max(2000),
});

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a task note between 3 and 2,000 characters." },
      { status: 400 },
    );
  }

  try {
    const [preferences] = await db
      .select({ timezone: userPreferences.timezone })
      .from(userPreferences)
      .where(eq(userPreferences.userId, session.userId))
      .limit(1);

    const dimensions = await db
      .select({
        id: lifeDimensions.id,
        slug: lifeDimensions.slug,
        name: lifeDimensions.name,
      })
      .from(lifeDimensions)
      .where(eq(lifeDimensions.isActive, true))
      .orderBy(asc(lifeDimensions.sortOrder));

    const allowedDimensions = dimensions.filter((item) =>
      [
        "business",
        "health",
        "learning",
        "relationships",
        "wealth",
        "content",
        "spirituality",
      ].includes(item.slug),
    );

    const analysis = await analyzeTaskText(
      parsed.data.text,
      allowedDimensions,
      preferences?.timezone ?? process.env.APP_TIMEZONE ?? "Asia/Kolkata",
    );

    const selectedDimension = allowedDimensions.find(
      (item) => item.slug === analysis.dimensionSlug,
    );

    return NextResponse.json({
      analysis: {
        ...analysis,
        dimensionId: selectedDimension?.id ?? null,
        dimensionName: selectedDimension?.name ?? null,
      },
    });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json(
        {
          error:
            "AI capture is not configured yet. Set AI_BASE_URL and AI_MODEL in your environment before using AI capture.",
        },
        { status: 503 },
      );
    }

    if (error instanceof AiProviderError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    console.error("Task analysis failed:", error);
    return NextResponse.json(
      { error: "Task analysis failed. Please try again." },
      { status: 500 },
    );
  }
}
