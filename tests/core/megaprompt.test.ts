/**
 * Tests for mega prompt generation
 */

import { describe, it, expect } from "vitest";
import { generateMegaPrompt, generateWeeklyReviewPrompt } from "../../src/core/megaprompt.js";
import type { MegaPromptData, HistorySummary, Scenario } from "../../src/types/index.js";

const SAMPLE_SCENARIO: Scenario = {
  id: "R001",
  title: "Circuit Breaker Design",
  context: "Design a circuit breaker for a payment service.",
  constraints: ["Must handle 1000 req/sec", "Must be fault tolerant"],
  deliverables: ["Circuit breaker implementation", "Fallback strategy"],
  timebox: "25 minutes",
  tags: ["reliability", "circuit-breakers"],
};

const SAMPLE_HISTORY: HistorySummary[] = [
  {
    date: "2026-02-15",
    scenario: "Retry Strategy for Flaky APIs",
    weaknesses: ["Missing exponential backoff", "No idempotency key"],
    strengths: ["Good rate limiting plan"],
    principle: "Always add jitter to retry backoff",
  },
];

const SAMPLE_PROMPT_DATA: MegaPromptData = {
  scenario: SAMPLE_SCENARIO,
  userAnswer: "I would implement a circuit breaker using the half-open state pattern...",
  history: SAMPLE_HISTORY,
  modelTarget: "claude",
};

describe("megaprompt.ts", () => {
  describe("generateMegaPrompt", () => {
    it("should include scenario title in prompt", () => {
      const prompt = generateMegaPrompt(SAMPLE_PROMPT_DATA);
      expect(prompt).toContain("Circuit Breaker Design");
    });

    it("should include scenario context", () => {
      const prompt = generateMegaPrompt(SAMPLE_PROMPT_DATA);
      expect(prompt).toContain("payment service");
    });

    it("should include user answer", () => {
      const prompt = generateMegaPrompt(SAMPLE_PROMPT_DATA);
      expect(prompt).toContain("half-open state pattern");
    });

    it("should include history context", () => {
      const prompt = generateMegaPrompt(SAMPLE_PROMPT_DATA);
      expect(prompt).toContain("2026-02-15");
      expect(prompt).toContain("Retry Strategy for Flaky APIs");
    });

    it("should include rubric dimensions", () => {
      const prompt = generateMegaPrompt(SAMPLE_PROMPT_DATA);
      expect(prompt).toContain("Failure Modes");
      expect(prompt).toContain("Observability");
      expect(prompt).toContain("Scaling");
    });

    it("should include output format sections", () => {
      const prompt = generateMegaPrompt(SAMPLE_PROMPT_DATA);
      expect(prompt).toContain("Scored Rubric");
      expect(prompt).toContain("What You Missed");
      expect(prompt).toContain("Memory Update");
      expect(prompt).toContain("3 Drills for Tomorrow");
    });

    it("should use different phrasing for ChatGPT", () => {
      const claudePrompt = generateMegaPrompt({ ...SAMPLE_PROMPT_DATA, modelTarget: "claude" });
      const chatgptPrompt = generateMegaPrompt({ ...SAMPLE_PROMPT_DATA, modelTarget: "chatgpt" });

      expect(claudePrompt).not.toBe(chatgptPrompt);
    });

    it("should work with no history", () => {
      const data = { ...SAMPLE_PROMPT_DATA, history: [] };
      const prompt = generateMegaPrompt(data);

      expect(prompt).toContain("first session");
    });

    it("should include all constraints", () => {
      const prompt = generateMegaPrompt(SAMPLE_PROMPT_DATA);
      expect(prompt).toContain("Must handle 1000 req/sec");
      expect(prompt).toContain("Must be fault tolerant");
    });
  });

  describe("generateWeeklyReviewPrompt", () => {
    it("should include session count", () => {
      const prompt = generateWeeklyReviewPrompt(SAMPLE_HISTORY);
      expect(prompt).toContain("1"); // 1 session
    });

    it("should include session data", () => {
      const prompt = generateWeeklyReviewPrompt(SAMPLE_HISTORY);
      expect(prompt).toContain("Retry Strategy for Flaky APIs");
    });

    it("should include all review sections", () => {
      const prompt = generateWeeklyReviewPrompt(SAMPLE_HISTORY);
      expect(prompt).toContain("Recurring Weaknesses");
      expect(prompt).toContain("7-Day Improvement Plan");
      expect(prompt).toContain("Skill Level Assessment");
    });

    it("should handle multiple sessions", () => {
      const multipleHistory: HistorySummary[] = [
        { date: "2026-02-15", scenario: "Retry Strategy", weaknesses: [], strengths: [], principle: "" },
        { date: "2026-02-14", scenario: "Circuit Breaker", weaknesses: [], strengths: [], principle: "" },
        { date: "2026-02-13", scenario: "Data Modeling", weaknesses: [], strengths: [], principle: "" },
      ];

      const prompt = generateWeeklyReviewPrompt(multipleHistory);
      expect(prompt).toContain("3"); // 3 sessions
      expect(prompt).toContain("Retry Strategy");
      expect(prompt).toContain("Circuit Breaker");
      expect(prompt).toContain("Data Modeling");
    });
  });
});
