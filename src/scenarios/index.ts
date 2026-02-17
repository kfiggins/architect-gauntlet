/**
 * Scenario selection logic with deterministic date-based rotation
 */

import { format } from "date-fns";
import { SCENARIOS } from "./library.js";
import { loadState, markScenarioUsed, isRecentlyUsedInState } from "../core/state.js";
import type { Scenario, State } from "../types/index.js";

/**
 * Simple hash function for date-based deterministic selection
 * Uses the date string to generate a consistent number
 */
function hashDate(date: Date): number {
  const dateStr = format(date, "yyyy-MM-dd");
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Selects today's scenario using deterministic date-based hashing
 * Avoids recently used scenarios when possible
 *
 * @param date - Date to select scenario for (default: today)
 * @param avoidRecentCount - Number of recent scenarios to avoid (default: 10)
 * @returns Selected scenario and whether state was updated
 */
export async function selectScenario(
  date: Date = new Date(),
  avoidRecentCount = 10
): Promise<{ scenario: Scenario; isNew: boolean }> {
  const state = await loadState();

  // Filter out recently used scenarios using already-loaded state
  const availableScenarios = [];
  const recentlyUsedScenarios = [];

  for (const scenario of SCENARIOS) {
    const isRecent = isRecentlyUsedInState(state, scenario.id, avoidRecentCount);
    if (isRecent) {
      recentlyUsedScenarios.push(scenario);
    } else {
      availableScenarios.push(scenario);
    }
  }

  // If all scenarios have been used recently, reset and use all
  const scenariosToChooseFrom =
    availableScenarios.length > 0 ? availableScenarios : SCENARIOS;

  // Deterministic selection based on date
  const hash = hashDate(date);
  const index = hash % scenariosToChooseFrom.length;
  const selectedScenario = scenariosToChooseFrom[index];

  // Check if this scenario was already used today
  const today = format(date, "yyyy-MM-dd");
  const isNew = state.last_session_date !== today;

  // Mark scenario as used and update last session date (only if it's a new session today)
  if (isNew) {
    await markScenarioUsed(selectedScenario.id);
    const { updateLastSessionDate } = await import("../core/state.js");
    await updateLastSessionDate(today);
  }

  return {
    scenario: selectedScenario,
    isNew,
  };
}

/**
 * Gets a specific scenario by ID
 *
 * @param scenarioId - Scenario ID to find
 * @returns Scenario or undefined if not found
 */
export function getScenarioById(scenarioId: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === scenarioId);
}

/**
 * Gets all scenarios by tag
 *
 * @param tag - Tag to filter by
 * @returns Array of scenarios with that tag
 */
export function getScenariosByTag(tag: string): Scenario[] {
  return SCENARIOS.filter((s) => s.tags.includes(tag));
}

/**
 * Gets scenario statistics
 *
 * @returns Stats about scenario library
 */
export function getScenarioStats(): {
  total: number;
  byTheme: Record<string, number>;
} {
  const byTheme: Record<string, number> = {};

  for (const scenario of SCENARIOS) {
    const primaryTag = scenario.tags[0]; // First tag is primary theme
    byTheme[primaryTag] = (byTheme[primaryTag] || 0) + 1;
  }

  return {
    total: SCENARIOS.length,
    byTheme,
  };
}
