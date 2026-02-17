/**
 * Tests for journal file management
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { homedir } from "os";
import { join } from "path";
import { promises as fs } from "fs";
import {
  createDailyJournal,
  readJournal,
  appendCritique,
  appendMegaPrompt,
  updateFrontmatter,
  getJournalPath,
  listJournals,
  getRecentJournals,
  loadIndex,
  saveIndexEntry,
} from "../../src/core/journal.js";
import type { Scenario, IndexEntry } from "../../src/types/index.js";

const TEST_JOURNAL_DIR = join(homedir(), ".gauntlet-journal-test");
const TEST_GAUNTLET_DIR = join(homedir(), ".gauntlet");

const SAMPLE_SCENARIO: Scenario = {
  id: "R001",
  title: "Test Scenario",
  context: "You need to design a reliable system.",
  constraints: ["Must handle 1000 req/sec", "Must be fault tolerant"],
  deliverables: ["Architecture diagram", "Failure modes analysis"],
  timebox: "25 minutes",
  tags: ["reliability", "distributed-systems"],
};

describe("journal.ts", () => {
  beforeEach(async () => {
    await fs.rm(TEST_JOURNAL_DIR, { recursive: true, force: true });
    await fs.rm(TEST_GAUNTLET_DIR, { recursive: true, force: true });
  });

  afterEach(async () => {
    await fs.rm(TEST_JOURNAL_DIR, { recursive: true, force: true });
    await fs.rm(TEST_GAUNTLET_DIR, { recursive: true, force: true });
  });

  describe("createDailyJournal", () => {
    it("should create journal file with correct frontmatter", async () => {
      const filePath = await createDailyJournal(
        TEST_JOURNAL_DIR,
        "2026-02-16",
        SAMPLE_SCENARIO,
        "claude"
      );

      expect(filePath).toContain("2026-02-16.md");

      const entry = await readJournal(filePath);
      expect(entry.date).toBe("2026-02-16");
      expect(entry.scenario_id).toBe("R001");
      expect(entry.scenario_title).toBe("Test Scenario");
      expect(entry.model_target).toBe("claude");
      expect(entry.self_rating).toBeNull();
      expect(entry.tags).toContain("reliability");
    });

    it("should create journal directory if it doesn't exist", async () => {
      const nestedDir = join(TEST_JOURNAL_DIR, "nested");
      await createDailyJournal(nestedDir, "2026-02-16", SAMPLE_SCENARIO, "claude");

      const stat = await fs.stat(nestedDir);
      expect(stat.isDirectory()).toBe(true);
    });

    it("should include scenario content in journal body", async () => {
      const filePath = await createDailyJournal(
        TEST_JOURNAL_DIR,
        "2026-02-16",
        SAMPLE_SCENARIO,
        "claude"
      );

      const entry = await readJournal(filePath);
      expect(entry.content).toContain("Test Scenario");
      expect(entry.content).toContain("Must handle 1000 req/sec");
    });

    it("should use correct path format", () => {
      const path = getJournalPath(TEST_JOURNAL_DIR, "2026-02-16");
      expect(path).toContain("2026-02-16.md");
    });
  });

  describe("appendCritique", () => {
    it("should append critique to journal file", async () => {
      const filePath = await createDailyJournal(
        TEST_JOURNAL_DIR,
        "2026-02-16",
        SAMPLE_SCENARIO,
        "claude"
      );

      const critique = "Your solution was missing circuit breakers and timeout configuration.";
      await appendCritique(filePath, critique);

      const content = await fs.readFile(filePath, "utf-8");
      expect(content).toContain(critique);
      expect(content).toContain("## Model Critique");
    });

    it("should throw if Model Critique section is missing", async () => {
      const filePath = join(TEST_JOURNAL_DIR, "test.md");
      await fs.mkdir(TEST_JOURNAL_DIR, { recursive: true });
      await fs.writeFile(filePath, "# No critique section here");

      await expect(appendCritique(filePath, "critique")).rejects.toThrow(
        "missing '## Model Critique' section"
      );
    });
  });

  describe("appendMegaPrompt", () => {
    it("should append mega prompt to journal file", async () => {
      const filePath = await createDailyJournal(
        TEST_JOURNAL_DIR,
        "2026-02-16",
        SAMPLE_SCENARIO,
        "claude"
      );

      const megaPrompt = "You are a Staff+ architect. Evaluate this design...";
      await appendMegaPrompt(filePath, megaPrompt);

      const content = await fs.readFile(filePath, "utf-8");
      expect(content).toContain(megaPrompt);
    });
  });

  describe("updateFrontmatter", () => {
    it("should update self_rating in frontmatter", async () => {
      const filePath = await createDailyJournal(
        TEST_JOURNAL_DIR,
        "2026-02-16",
        SAMPLE_SCENARIO,
        "claude"
      );

      await updateFrontmatter(filePath, { self_rating: 4 });

      const entry = await readJournal(filePath);
      expect(entry.self_rating).toBe(4);
    });

    it("should preserve other frontmatter fields", async () => {
      const filePath = await createDailyJournal(
        TEST_JOURNAL_DIR,
        "2026-02-16",
        SAMPLE_SCENARIO,
        "claude"
      );

      await updateFrontmatter(filePath, { self_rating: 3 });

      const entry = await readJournal(filePath);
      expect(entry.scenario_id).toBe("R001");
      expect(entry.scenario_title).toBe("Test Scenario");
      expect(entry.date).toBe("2026-02-16");
    });

    it("should not corrupt journal content", async () => {
      const filePath = await createDailyJournal(
        TEST_JOURNAL_DIR,
        "2026-02-16",
        SAMPLE_SCENARIO,
        "claude"
      );

      const originalEntry = await readJournal(filePath);
      await updateFrontmatter(filePath, { self_rating: 5 });
      const updatedEntry = await readJournal(filePath);

      expect(updatedEntry.content.trim()).toBe(originalEntry.content.trim());
    });
  });

  describe("listJournals and getRecentJournals", () => {
    it("should list journals sorted by date descending", async () => {
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-14", SAMPLE_SCENARIO, "claude");
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-16", SAMPLE_SCENARIO, "claude");
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-15", SAMPLE_SCENARIO, "claude");

      const files = await listJournals(TEST_JOURNAL_DIR);

      expect(files).toHaveLength(3);
      expect(files[0]).toContain("2026-02-16");
      expect(files[1]).toContain("2026-02-15");
      expect(files[2]).toContain("2026-02-14");
    });

    it("should return empty array for missing directory", async () => {
      const files = await listJournals(join(TEST_JOURNAL_DIR, "nonexistent"));
      expect(files).toEqual([]);
    });

    it("should get N most recent journal entries", async () => {
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-14", SAMPLE_SCENARIO, "claude");
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-16", SAMPLE_SCENARIO, "claude");
      await createDailyJournal(TEST_JOURNAL_DIR, "2026-02-15", SAMPLE_SCENARIO, "claude");

      const entries = await getRecentJournals(TEST_JOURNAL_DIR, 2);

      expect(entries).toHaveLength(2);
      expect(entries[0].date).toBe("2026-02-16");
      expect(entries[1].date).toBe("2026-02-15");
    });
  });

  describe("index management", () => {
    it("should save and load index entries", async () => {
      const entry: IndexEntry = {
        date: "2026-02-16",
        scenario_id: "R001",
        scenario_title: "Test Scenario",
        tags: ["reliability"],
        self_rating: 4,
        strengths: ["Good failure mode analysis"],
        weaknesses: ["Missing circuit breakers"],
      };

      await saveIndexEntry(entry);
      const index = await loadIndex();

      expect(index).toHaveLength(1);
      expect(index[0].date).toBe("2026-02-16");
      expect(index[0].self_rating).toBe(4);
    });

    it("should update existing entry for same date", async () => {
      const entry1: IndexEntry = {
        date: "2026-02-16",
        scenario_id: "R001",
        scenario_title: "Test",
        tags: [],
        self_rating: 3,
        strengths: [],
        weaknesses: [],
      };

      const entry2: IndexEntry = {
        ...entry1,
        self_rating: 5,
      };

      await saveIndexEntry(entry1);
      await saveIndexEntry(entry2);

      const index = await loadIndex();
      expect(index).toHaveLength(1);
      expect(index[0].self_rating).toBe(5);
    });

    it("should return empty array if no index exists", async () => {
      const index = await loadIndex();
      expect(index).toEqual([]);
    });
  });
});
