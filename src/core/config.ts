/**
 * Configuration management for Gauntlet CLI
 * Config stored at ~/.gauntlet/config.json
 */

import { z } from "zod";
import inquirer from "inquirer";
import { expandTilde, fileExists, readFile, writeFile } from "../utils/files.js";
import type { Config } from "../types/index.js";

const CONFIG_PATH = "~/.gauntlet/config.json";

/**
 * Zod schema for config validation
 */
const ConfigSchema = z.object({
  preferred_model: z.enum(["chatgpt", "claude"]),
  history_in_prompt_count: z.number().min(0).max(20),
  journal_dir: z.string().min(1),
  open_target: z.enum(["none", "chatgpt", "claude"]),
});

/**
 * Default configuration
 */
const DEFAULT_CONFIG: Config = {
  preferred_model: "claude",
  history_in_prompt_count: 7,
  journal_dir: "~/ArchitectJournal",
  open_target: "claude",
};

/**
 * Interactive configuration initialization
 *
 * @returns Promise resolving to new config
 */
export async function initConfig(): Promise<Config> {
  console.log("\n🎯 Welcome to Gauntlet! Let's set up your configuration.\n");

  const answers = await inquirer.prompt([
    {
      type: "list",
      name: "preferred_model",
      message: "Which AI model do you prefer for critiques?",
      choices: [
        { name: "Claude (Anthropic)", value: "claude" },
        { name: "ChatGPT (OpenAI)", value: "chatgpt" },
      ],
      default: "claude",
    },
    {
      type: "number",
      name: "history_in_prompt_count",
      message: "How many past sessions should be included in prompts?",
      default: 7,
      validate: (value) => {
        if (value >= 0 && value <= 20) return true;
        return "Please enter a number between 0 and 20";
      },
    },
    {
      type: "input",
      name: "journal_dir",
      message: "Where should journal entries be saved?",
      default: "~/ArchitectJournal",
      validate: (value) => {
        if (value.trim().length > 0) return true;
        return "Journal directory cannot be empty";
      },
    },
    {
      type: "list",
      name: "open_target",
      message: "Should the CLI automatically open your browser?",
      choices: [
        { name: "Yes, open Claude", value: "claude" },
        { name: "Yes, open ChatGPT", value: "chatgpt" },
        { name: "No, I'll copy/paste manually", value: "none" },
      ],
      default: "claude",
    },
  ]);

  const config: Config = {
    preferred_model: answers.preferred_model,
    history_in_prompt_count: answers.history_in_prompt_count,
    journal_dir: answers.journal_dir,
    open_target: answers.open_target,
  };

  // Validate config
  ConfigSchema.parse(config);

  // Save config
  await saveConfig(config);

  console.log("\n✅ Configuration saved to ~/.gauntlet/config.json\n");

  return config;
}

/**
 * Loads configuration, prompting for init if missing
 *
 * @param skipInit - If true, throws error instead of initializing
 * @returns Promise resolving to config
 */
export async function loadConfig(skipInit = false): Promise<Config> {
  const configPath = expandTilde(CONFIG_PATH);

  if (!(await fileExists(configPath))) {
    if (skipInit) {
      throw new Error("Config not found. Run `gauntlet start` to initialize.");
    }
    return initConfig();
  }

  try {
    const content = await readFile(configPath);
    const parsed = JSON.parse(content);
    const validated = ConfigSchema.parse(parsed);
    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      if (skipInit) {
        throw new Error(
          `Config validation failed: ${error.errors.map((e) => e.message).join(", ")}`
        );
      }
      console.error("⚠️  Config validation failed:");
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join(".")}: ${err.message}`);
      });
      console.log("\nRe-initializing configuration...\n");
      return initConfig();
    }
    throw error;
  }
}

/**
 * Saves configuration to disk
 *
 * @param config - Config to save
 */
export async function saveConfig(config: Config): Promise<void> {
  ConfigSchema.parse(config); // Validate before saving
  const configPath = expandTilde(CONFIG_PATH);
  await writeFile(configPath, JSON.stringify(config, null, 2));
}

/**
 * Updates specific config fields
 *
 * @param updates - Partial config to merge
 */
export async function updateConfig(updates: Partial<Config>): Promise<Config> {
  const config = await loadConfig(true);
  const updated = { ...config, ...updates };
  await saveConfig(updated);
  return updated;
}

/**
 * Gets the config file path (for display purposes)
 */
export function getConfigPath(): string {
  return expandTilde(CONFIG_PATH);
}
