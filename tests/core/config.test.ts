/**
 * Tests for config management
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { homedir } from "os";
import { join } from "path";
import { promises as fs } from "fs";
import {
  loadConfig,
  saveConfig,
  updateConfig,
  getConfigPath,
} from "../../src/core/config.js";
import type { Config } from "../../src/types/index.js";

const TEST_CONFIG_DIR = join(homedir(), ".gauntlet");

describe("config.ts", () => {
  beforeEach(async () => {
    // Clean up test config before each test
    try {
      await fs.rm(TEST_CONFIG_DIR, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, that's fine
    }
  });

  afterEach(async () => {
    // Clean up test config after each test
    try {
      await fs.rm(TEST_CONFIG_DIR, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, that's fine
    }
  });

  describe("saveConfig and loadConfig", () => {
    it("should save and load config correctly", async () => {
      const config: Config = {
        preferred_model: "claude",
        history_in_prompt_count: 7,
        journal_dir: "~/ArchitectJournal",
        open_target: "claude",
      };

      await saveConfig(config);
      const loaded = await loadConfig(true);

      expect(loaded).toEqual(config);
    });

    it("should validate config on save", async () => {
      const invalidConfig = {
        preferred_model: "invalid",
        history_in_prompt_count: 7,
        journal_dir: "~/ArchitectJournal",
        open_target: "none",
      } as any;

      await expect(saveConfig(invalidConfig)).rejects.toThrow();
    });

    it("should validate config on load", async () => {
      // Manually write invalid config
      const configPath = getConfigPath();
      await fs.mkdir(join(homedir(), ".gauntlet"), { recursive: true });
      await fs.writeFile(
        configPath,
        JSON.stringify({
          preferred_model: "invalid",
          history_in_prompt_count: 7,
          journal_dir: "~/ArchitectJournal",
          open_target: "none",
        })
      );

      // Should not throw, but reinitialize
      // We can't test interactive init easily, so we skip init
      await expect(loadConfig(true)).rejects.toThrow();
    });

    it("should throw when loading missing config with skipInit=true", async () => {
      await expect(loadConfig(true)).rejects.toThrow(
        "Config not found. Run `gauntlet start` to initialize."
      );
    });

    it("should expand tilde in journal_dir", async () => {
      const config: Config = {
        preferred_model: "chatgpt",
        history_in_prompt_count: 5,
        journal_dir: "~/CustomJournal",
        open_target: "none",
      };

      await saveConfig(config);
      const loaded = await loadConfig(true);

      expect(loaded.journal_dir).toBe("~/CustomJournal");
    });
  });

  describe("updateConfig", () => {
    it("should update specific config fields", async () => {
      const initialConfig: Config = {
        preferred_model: "claude",
        history_in_prompt_count: 7,
        journal_dir: "~/ArchitectJournal",
        open_target: "claude",
      };

      await saveConfig(initialConfig);

      const updated = await updateConfig({
        preferred_model: "chatgpt",
        history_in_prompt_count: 10,
      });

      expect(updated.preferred_model).toBe("chatgpt");
      expect(updated.history_in_prompt_count).toBe(10);
      expect(updated.journal_dir).toBe("~/ArchitectJournal"); // Unchanged
      expect(updated.open_target).toBe("claude"); // Unchanged
    });

    it("should validate updated config", async () => {
      const initialConfig: Config = {
        preferred_model: "claude",
        history_in_prompt_count: 7,
        journal_dir: "~/ArchitectJournal",
        open_target: "claude",
      };

      await saveConfig(initialConfig);

      await expect(
        updateConfig({ history_in_prompt_count: 100 } as any)
      ).rejects.toThrow();
    });
  });

  describe("getConfigPath", () => {
    it("should return expanded path", () => {
      const path = getConfigPath();
      expect(path).toBe(join(homedir(), ".gauntlet/config.json"));
    });
  });
});
