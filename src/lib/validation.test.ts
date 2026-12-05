import { describe, expect, it } from "vitest";
import { taskTitleSchema, uuidSchema } from "./validation";

describe("task input validation", () => {
  it("accepts a non-empty task title", () => {
    expect(taskTitleSchema.safeParse("Prepare tomorrow's priorities").success).toBe(true);
  });
  it("rejects blank and oversized task titles", () => {
    expect(taskTitleSchema.safeParse("   ").success).toBe(false);
    expect(taskTitleSchema.safeParse("x".repeat(241)).success).toBe(false);
  });
  it("validates UUID identifiers", () => {
    expect(uuidSchema.safeParse("d9428888-122b-4f35-8b2e-0c5e6f6f2b0a").success).toBe(true);
    expect(uuidSchema.safeParse("not-a-uuid").success).toBe(false);
  });
});
