/**
 * Tests for history loading and summarization
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { homedir } from "os";
import { join } from "path";
import { promises as fs } from "fs";
import { loadRecentHistory, formatHistoryForPrompt } from "../../src/core/history.js";
import { createDailyJournal } from "../../src/core/journal.js";
import type { Scenario, HistorySummary } from "../../src/types/index.js";

const TEST_JOURNAL_DIR = join(homedir(), ".gauntlet-history-test");

const SAMPLE_SCENARIO: Scenario = {
  id: "R001",
  title: "Circuit Breaker Design",
  context: "You need to implement circuit breakers.",
  constraints: ["Must handle 1000 req/sec"],
  deliverables: ["Circuit breaker implementation"],
  timebox: "25 minutes",
  tags: ["reliability"],
};

describe("history.ts", () => {
  beforeEach(async () => {
    await fs.rm(TEST_JOURNAL_DIR, { recursive: true, force: true });
  });

  afterEach(async () => {
    await fs.rm(TEST_JOURNAL_DIR, { recursive: true, force: true });
  });

  describe("loadRecentHistory", () => {
    it("should return empty array if no journals exist", async () => {
      const history = await loadRecentHistory(7, TEST_JOURNAL_DIR);
      expect(history).toEqual([]);
    });

    it("should return empty array if count is 0", async () => {
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-16", SAMPLE_SCENARIO, "claude");
      const history = await loadRecentHistory(0, TEST_JOURNAL_DIR);
      expect(history).toEqual([]);
    });

    it("should return history from journal files", async () => {
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-16", SAMPLE_SCENARIO, "claude");
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-15", SAMPLE_SCENARIO, "claude");

      const history = await loadRecentHistory(7, TEST_JOURNAL_DIR);

      expect(history.length).toBeGreaterThan(0);
      expect(history[0].date).toBe("2026-02-16"); // Most recent first
    });

    it("should limit to requested count", async () => {
      for (let i = 1; i <= 5; i++) {
        await createDailyJournal(
          TEST_JOURNAL_DIR,
          `2026-02-${(10 + i).toString().padStart(2, "0")}`,
          SAMPLE_SCENARIO,
          "claude"
        );
      }

      const history = await loadRecentHistory(3, TEST_JOURNAL_DIR);
      expect(history.length).toBeLessThanOrEqual(3);
    });
  });

  describe("formatHistoryForPrompt", () => {
    it("should return new session message when no history", () => {
      const result = formatHistoryForPrompt([]);
      expect(result).toContain("first session");
    });

    it("should format history summaries", () => {
      const summaries: HistorySummary[] = [
        {
          date: "2026-02-16",
          scenario: "Circuit Breaker Design",
          weaknesses: ["Missing timeout configuration"],
          strengths: ["Good fallback design"],
          principle: "Always configure timeouts at service boundaries",
        },
      ];

      const result = formatHistoryForPrompt(summaries);

      expect(result).toContain("2026-02-16");
      expect(result).toContain("Circuit Breaker Design");
      expect(result).toContain("Missing timeout configuration");
      expect(result).toContain("Good fallback design");
      expect(result).toContain("Always configure timeouts");
    });

    it("should handle summaries with empty fields", () => {
      const summaries: HistorySummary[] = [
        {
          date: "2026-02-16",
          scenario: "Test Scenario",
          weaknesses: [],
          strengths: [],
          principle: "",
        },
      ];

      const result = formatHistoryForPrompt(summaries);
      expect(result).toContain("2026-02-16");
      expect(result).not.toContain("Missed:");
      expect(result).not.toContain("Strength:");
    });
  });
});
