/**
 * Tests for state management
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { homedir } from "os";
import { join } from "path";
import { promises as fs } from "fs";
import {
  loadState,
  saveState,
  markScenarioUsed,
  updateLastSessionDate,
  wasRecentlyUsed,
  getStatePath,
} from "../../src/core/state.js";
import type { State } from "../../src/types/index.js";

const TEST_STATE_DIR = join(homedir(), ".gauntlet");

describe("state.ts", () => {
  beforeEach(async () => {
    // Clean up test state before each test
    try {
      await fs.rm(TEST_STATE_DIR, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, that's fine
    }
  });

  afterEach(async () => {
    // Clean up test state after each test
    try {
      await fs.rm(TEST_STATE_DIR, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, that's fine
    }
  });

  describe("loadState and saveState", () => {
    it("should create default state if missing", async () => {
      const state = await loadState();

      expect(state.used_scenario_ids).toEqual([]);
      expect(state.last_session_date).toBe("");
    });

    it("should save and load state correctly", async () => {
      const state: State = {
        used_scenario_ids: ["S001", "S002", "S003"],
        last_session_date: "2026-02-16",
      };

      await saveState(state);
      const loaded = await loadState();

      expect(loaded).toEqual(state);
    });

    it("should validate state on save", async () => {
      const invalidState = {
        used_scenario_ids: "not-an-array",
        last_session_date: "2026-02-16",
      } as any;

      await expect(saveState(invalidState)).rejects.toThrow();
    });

    it("should reset to defaults if state is corrupted", async () => {
      // Manually write invalid state
      const statePath = getStatePath();
      await fs.mkdir(join(homedir(), ".gauntlet"), { recursive: true });
      await fs.writeFile(
        statePath,
        JSON.stringify({
          used_scenario_ids: "invalid",
          last_session_date: "2026-02-16",
        })
      );

      const state = await loadState();

      // Should have reset to defaults
      expect(state.used_scenario_ids).toEqual([]);
      expect(state.last_session_date).toBe("");
    });
  });

  describe("markScenarioUsed", () => {
    it("should add scenario to used list", async () => {
      await markScenarioUsed("S001");

      const state = await loadState();
      expect(state.used_scenario_ids).toContain("S001");
    });

    it("should add scenario to front of list", async () => {
      await markScenarioUsed("S001");
      await markScenarioUsed("S002");
      await markScenarioUsed("S003");

      const state = await loadState();
      expect(state.used_scenario_ids[0]).toBe("S003");
      expect(state.used_scenario_ids[1]).toBe("S002");
      expect(state.used_scenario_ids[2]).toBe("S001");
    });

    it("should not duplicate scenarios", async () => {
      await markScenarioUsed("S001");
      await markScenarioUsed("S002");
      await markScenarioUsed("S001"); // Duplicate

      const state = await loadState();
      expect(state.used_scenario_ids).toEqual(["S001", "S002"]);
    });

    it("should keep only last 20 scenarios", async () => {
      // Add 25 scenarios
      for (let i = 1; i <= 25; i++) {
        await markScenarioUsed(`S${i.toString().padStart(3, "0")}`);
      }

      const state = await loadState();
      expect(state.used_scenario_ids).toHaveLength(20);
      expect(state.used_scenario_ids[0]).toBe("S025");
      expect(state.used_scenario_ids[19]).toBe("S006");
    });
  });

  describe("updateLastSessionDate", () => {
    it("should update last session date", async () => {
      await updateLastSessionDate("2026-02-16");

      const state = await loadState();
      expect(state.last_session_date).toBe("2026-02-16");
    });

    it("should overwrite previous date", async () => {
      await updateLastSessionDate("2026-02-15");
      await updateLastSessionDate("2026-02-16");

      const state = await loadState();
      expect(state.last_session_date).toBe("2026-02-16");
    });
  });

  describe("wasRecentlyUsed", () => {
    it("should return true if scenario was recently used", async () => {
      await markScenarioUsed("S001");
      await markScenarioUsed("S002");
      await markScenarioUsed("S003");

      const wasUsed = await wasRecentlyUsed("S002");
      expect(wasUsed).toBe(true);
    });

    it("should return false if scenario was not used", async () => {
      await markScenarioUsed("S001");
      await markScenarioUsed("S002");

      const wasUsed = await wasRecentlyUsed("S003");
      expect(wasUsed).toBe(false);
    });

    it("should respect withinLast parameter", async () => {
      // Add 15 scenarios
      for (let i = 1; i <= 15; i++) {
        await markScenarioUsed(`S${i.toString().padStart(3, "0")}`);
      }

      // S001 is at index 14 (15th item)
      const recentCheck = await wasRecentlyUsed("S001", 10);
      const olderCheck = await wasRecentlyUsed("S001", 20);

      expect(recentCheck).toBe(false); // Not in last 10
      expect(olderCheck).toBe(true); // But is in last 20
    });
  });

  describe("getStatePath", () => {
    it("should return expanded path", () => {
      const path = getStatePath();
      expect(path).toBe(join(homedir(), ".gauntlet/state.json"));
    });
  });
});
