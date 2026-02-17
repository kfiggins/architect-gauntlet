/**
 * History loading and summarization for Gauntlet CLI
 * Extracts compact summaries from past journal entries for mega prompt context
 */

import { getRecentJournals } from "./journal.js";
import type { HistorySummary, JournalEntry } from "../types/index.js";

/**
 * Extracts a compact history summary from a journal entry
 * Parses the Reflection section for weaknesses and principle
 *
 * @param entry - Parsed journal entry
 * @returns Compact history summary or null if entry is too sparse
 */
function extractSummary(entry: JournalEntry): HistorySummary | null {
  const content = entry.content;

  if (!entry.date || !entry.scenario_title) return null;

  // Extract "Missed:" from Reflection section
  const weaknesses: string[] = [];
  const missedMatch = content.match(/##\s*Reflection[\s\S]*?-\s*Missed:\s*([^\n]+)/);
  if (missedMatch && missedMatch[1].trim() !== "") {
    const raw = missedMatch[1].trim();
    if (raw !== "<!-- missing -->" && raw.length > 0) {
      weaknesses.push(raw);
    }
  }

  // Extract "Principle:" from Reflection section
  let principle = "";
  const principleMatch = content.match(/##\s*Reflection[\s\S]*?-\s*Principle:\s*([^\n]+)/);
  if (principleMatch && principleMatch[1].trim() !== "") {
    const raw = principleMatch[1].trim();
    if (raw !== "<!-- missing -->" && raw.length > 0) {
      principle = raw;
    }
  }

  // Extract strengths from Model Critique section (look for "Strengths" or "What you did well")
  const strengths: string[] = [];
  const strengthsMatch = content.match(
    /(?:Strengths|What you did well)[:\s]+([^\n]+(?:\n-[^\n]+)*)/i
  );
  if (strengthsMatch) {
    const raw = strengthsMatch[1].trim();
    if (raw.length > 0) {
      strengths.push(raw.split("\n")[0].replace(/^-\s*/, "").trim());
    }
  }

  return {
    date: entry.date,
    scenario: entry.scenario_title,
    weaknesses,
    strengths,
    principle,
  };
}

/**
 * Loads recent journal entries and converts them to compact history summaries
 *
 * @param count - Number of recent sessions to load
 * @param journalDir - Path to journal directory
 * @returns Array of history summaries (most recent first)
 */
export async function loadRecentHistory(
  count: number,
  journalDir: string
): Promise<HistorySummary[]> {
  if (count <= 0) return [];

  const entries = await getRecentJournals(journalDir, count);
  const summaries: HistorySummary[] = [];

  for (const entry of entries) {
    const summary = extractSummary(entry);
    if (summary) {
      summaries.push(summary);
    }
  }

  return summaries;
}

/**
 * Formats history summaries as compact text blocks for mega prompt inclusion
 *
 * @param summaries - Array of history summaries
 * @returns Formatted string for inclusion in mega prompt
 */
export function formatHistoryForPrompt(summaries: HistorySummary[]): string {
  if (summaries.length === 0) {
    return "(No previous sessions yet — this is your first session!)";
  }

  const lines = summaries.map((s) => {
    const parts = [`📅 ${s.date} | ${s.scenario}`];

    if (s.weaknesses.length > 0) {
      parts.push(`   ❌ Missed: ${s.weaknesses.join("; ")}`);
    }
    if (s.strengths.length > 0) {
      parts.push(`   ✅ Strength: ${s.strengths.join("; ")}`);
    }
    if (s.principle) {
      parts.push(`   💡 Principle: ${s.principle}`);
    }

    return parts.join("\n");
  });

  return lines.join("\n\n");
}
