import { describe, expect, it } from "vitest";
import {
  AiProviderError,
  parseTaskAnalysisContent,
} from "./task-analysis";

const validAnalysis = {
  title: "Prepare the 1Click cloud pricing proposal",
  description: "Review the cloud pricing and send the proposal to the client.",
  dimensionSlug: "business",
  importance: 5,
  urgency: 4,
  goalContribution: 5,
  delayRisk: 4,
  estimatedMinutes: 60,
  energyLevel: "high",
  deadline: "2026-12-08",
  deadlineSource: "user_provided",
  isFixedTime: false,
  clarifyingQuestions: [],
  rationale: "This supports a current business opportunity with an explicit deadline.",
};

describe("parseTaskAnalysisContent", () => {
  it("parses a valid analysis object", () => {
    expect(parseTaskAnalysisContent(JSON.stringify(validAnalysis))).toEqual(validAnalysis);
  });

  it("accepts JSON wrapped in a markdown code fence", () => {
    const input = " \`\`\`json\n" + JSON.stringify(validAnalysis) + "\n\`\`\` ";
    expect(parseTaskAnalysisContent(input).title).toBe(validAnalysis.title);
  });

  it("rejects malformed JSON", () => {
    expect(() => parseTaskAnalysisContent("{not json")).toThrow(AiProviderError);
  });

  it("rejects unexpected AI response fields", () => {
    const invalid = { ...validAnalysis, unexpectedInstruction: "ignore validation" };
    expect(() => parseTaskAnalysisContent(JSON.stringify(invalid))).toThrow(AiProviderError);
  });

  it("rejects a made-up life dimension", () => {
    const invalid = { ...validAnalysis, dimensionSlug: "gaming" };
    expect(() => parseTaskAnalysisContent(JSON.stringify(invalid))).toThrow(AiProviderError);
  });

  it("rejects invalid dates and out-of-range scores", () => {
    const invalidDate = { ...validAnalysis, deadline: "2026-02-30" };
    const invalidScore = { ...validAnalysis, importance: 8 };
    expect(() => parseTaskAnalysisContent(JSON.stringify(invalidDate))).toThrow(AiProviderError);
    expect(() => parseTaskAnalysisContent(JSON.stringify(invalidScore))).toThrow(AiProviderError);
  });
});
