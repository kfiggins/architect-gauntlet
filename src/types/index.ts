/**
 * Core type definitions for the Gauntlet CLI
 */

/**
 * User configuration stored in ~/.gauntlet/config.json
 */
export interface Config {
  preferred_model: "chatgpt" | "claude";
  history_in_prompt_count: number;
  journal_dir: string; // e.g., ~/ArchitectJournal
  open_target: "none" | "chatgpt" | "claude";
}

/**
 * Application state stored in ~/.gauntlet/state.json
 */
export interface State {
  used_scenario_ids: string[];
  last_session_date: string; // ISO 8601 format
}

/**
 * A single architecture scenario
 */
export interface Scenario {
  id: string;
  title: string;
  context: string;
  constraints: string[];
  deliverables: string[];
  timebox: string;
  tags: string[];
}

/**
 * A daily journal entry (parsed from markdown + frontmatter)
 */
export interface JournalEntry {
  date: string;
  scenario_id: string;
  scenario_title: string;
  model_target: string;
  self_rating: number | null;
  tags: string[];
  content: string; // Full markdown content
}

/**
 * Index entry for quick lookups (stored in ~/.gauntlet/index.json)
 */
export interface IndexEntry {
  date: string;
  scenario_id: string;
  scenario_title: string;
  tags: string[];
  self_rating: number | null;
  strengths: string[];
  weaknesses: string[];
}

/**
 * Summarized history entry for inclusion in mega prompts
 */
export interface HistorySummary {
  date: string;
  scenario: string;
  weaknesses: string[];
  strengths: string[];
  principle: string;
}

/**
 * Mega prompt template data
 */
export interface MegaPromptData {
  scenario: Scenario;
  userAnswer: string;
  history: HistorySummary[];
  modelTarget: "chatgpt" | "claude";
}
