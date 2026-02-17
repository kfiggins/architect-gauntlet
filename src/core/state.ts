/**
 * Application state management for Gauntlet CLI
 * State stored at ~/.gauntlet/state.json
 */

import { z } from "zod";
import { expandTilde, fileExists, readFile, writeFile } from "../utils/files.js";
import type { State } from "../types/index.js";

const STATE_PATH = "~/.gauntlet/state.json";

/**
 * Zod schema for state validation
 */
const StateSchema = z.object({
  used_scenario_ids: z.array(z.string()),
  last_session_date: z.string(),
});

/**
 * Default empty state
 */
const DEFAULT_STATE: State = {
  used_scenario_ids: [],
  last_session_date: "",
};

/**
 * Loads application state from disk
 *
 * @returns Promise resolving to state
 */
export async function loadState(): Promise<State> {
  const statePath = expandTilde(STATE_PATH);

  if (!(await fileExists(statePath))) {
    // Create default state
    await saveState(DEFAULT_STATE);
    return DEFAULT_STATE;
  }

  try {
    const content = await readFile(statePath);
    const parsed = JSON.parse(content);
    const validated = StateSchema.parse(parsed);
    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.warn("⚠️  State validation failed, resetting to defaults");
      await saveState(DEFAULT_STATE);
      return DEFAULT_STATE;
    }
    throw error;
  }
}

/**
 * Saves application state to disk
 *
 * @param state - State to save
 */
export async function saveState(state: State): Promise<void> {
  StateSchema.parse(state); // Validate before saving
  const statePath = expandTilde(STATE_PATH);
  await writeFile(statePath, JSON.stringify(state, null, 2));
}

/**
 * Adds a scenario ID to the used list
 *
 * @param scenarioId - Scenario ID to mark as used
 */
export async function markScenarioUsed(scenarioId: string): Promise<void> {
  const state = await loadState();

  // Add to front of list (most recent first)
  state.used_scenario_ids = [
    scenarioId,
    ...state.used_scenario_ids.filter((id) => id !== scenarioId),
  ];

  // Keep only last 20 used scenarios to avoid unbounded growth
  state.used_scenario_ids = state.used_scenario_ids.slice(0, 20);

  await saveState(state);
}

/**
 * Updates the last session date
 *
 * @param date - ISO 8601 date string
 */
export async function updateLastSessionDate(date: string): Promise<void> {
  const state = await loadState();
  state.last_session_date = date;
  await saveState(state);
}

/**
 * Checks if a scenario was recently used (async version that loads state)
 *
 * @param scenarioId - Scenario ID to check
 * @param withinLast - Number of recent scenarios to check (default: 10)
 * @returns True if scenario was used recently
 */
export async function wasRecentlyUsed(
  scenarioId: string,
  withinLast = 10
): Promise<boolean> {
  const state = await loadState();
  return isRecentlyUsedInState(state, scenarioId, withinLast);
}

/**
 * Pure function: checks if scenario was recently used given a state object
 * Use this when you already have state loaded to avoid redundant file reads
 *
 * @param state - Already-loaded state
 * @param scenarioId - Scenario ID to check
 * @param withinLast - Number of recent scenarios to check (default: 10)
 * @returns True if scenario was used recently
 */
export function isRecentlyUsedInState(
  state: State,
  scenarioId: string,
  withinLast = 10
): boolean {
  const recent = state.used_scenario_ids.slice(0, withinLast);
  return recent.includes(scenarioId);
}

/**
 * Gets the state file path (for display purposes)
 */
export function getStatePath(): string {
  return expandTilde(STATE_PATH);
}
