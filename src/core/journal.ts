/**
 * Journal file management for Gauntlet CLI
 * Creates and manages daily markdown entries with YAML frontmatter
 */

import { join } from "path";
import { format } from "date-fns";
import matter from "gray-matter";
import {
  expandTilde,
  ensureDir,
  fileExists,
  readFile,
  writeFile,
  listFiles,
} from "../utils/files.js";
import type { JournalEntry, IndexEntry, Scenario } from "../types/index.js";

const INDEX_PATH = "~/.gauntlet/index.json";

/**
 * Gets the file path for a daily journal entry
 */
export function getJournalPath(journalDir: string, date: string): string {
  return join(expandTilde(journalDir), `${date}.md`);
}

/**
 * Gets today's journal file path
 */
export function getTodayJournalPath(journalDir: string): string {
  const today = format(new Date(), "yyyy-MM-dd");
  return getJournalPath(journalDir, today);
}

/**
 * Creates a new daily journal entry with scenario and template
 *
 * @param journalDir - Directory to store journals
 * @param date - Date for the entry (YYYY-MM-DD)
 * @param scenario - Today's scenario
 * @param modelTarget - Target AI model
 * @returns Path to created file
 */
export async function createDailyJournal(
  journalDir: string,
  date: string,
  scenario: Scenario,
  modelTarget: "chatgpt" | "claude"
): Promise<string> {
  const filePath = getJournalPath(journalDir, date);

  // Create journal directory if needed
  await ensureDir(expandTilde(journalDir));

  // Build the initial journal entry
  const frontmatter = {
    date,
    scenario_id: scenario.id,
    scenario_title: scenario.title,
    model_target: modelTarget,
    self_rating: null,
    tags: scenario.tags,
  };

  const content = buildJournalContent(scenario);
  const fullContent = matter.stringify(content, frontmatter);

  await writeFile(filePath, fullContent);

  return filePath;
}

/**
 * Builds the initial journal content body (scenario section + answer template)
 */
function buildJournalContent(scenario: Scenario): string {
  const constraintsList = scenario.constraints
    .map((c) => `- ${c}`)
    .join("\n");
  const deliverablesList = scenario.deliverables
    .map((d) => `- [ ] ${d}`)
    .join("\n");

  return `
# ${scenario.title}

## Scenario

${scenario.context}

**Constraints:**
${constraintsList}

**Deliverables (timebox: ${scenario.timebox}):**
${deliverablesList}

## My Answer

### Goals
<!-- What you're trying to achieve -->

### Constraints & Assumptions
<!-- What you're taking as given or assuming to be true -->

### Architecture (High Level)
<!-- System components and their interactions -->

### Data Model
<!-- Key entities, relationships, storage choices -->

### Failure Modes & Resiliency
<!-- What can go wrong? How do you handle it? -->

### Observability Plan
<!-- Metrics, logs, traces, alerts -->

### Cost & Scaling
<!-- Cost drivers, scaling bottlenecks, mitigation strategies -->

### Tradeoffs
<!-- What you're optimizing for vs. what you're sacrificing -->

### AI Agent Execution Plan
<!-- How would you break this into steps for AI agents to implement?
     What validation gates would you use between steps? -->

## Mega Prompt
<!-- Generated and filled by gauntlet start -->

## Model Critique
<!-- Filled by gauntlet paste -->

## Reflection
- Missed:
- Principle:

## Metadata
- duration_minutes:
- notes:
`;
}

/**
 * Reads and parses a journal file
 *
 * @param filePath - Path to journal file
 * @returns Parsed journal entry
 */
export async function readJournal(filePath: string): Promise<JournalEntry> {
  const content = await readFile(filePath);
  const parsed = matter(content);

  return {
    date: parsed.data.date ?? "",
    scenario_id: parsed.data.scenario_id ?? "",
    scenario_title: parsed.data.scenario_title ?? "",
    model_target: parsed.data.model_target ?? "claude",
    self_rating: parsed.data.self_rating ?? null,
    tags: parsed.data.tags ?? [],
    content: parsed.content,
  };
}

/**
 * Appends critique to today's journal under ## Model Critique section
 *
 * @param filePath - Path to journal file
 * @param critique - Model critique text to append
 */
export async function appendCritique(
  filePath: string,
  critique: string
): Promise<void> {
  const content = await readFile(filePath);
  const marker = "## Model Critique";

  if (!content.includes(marker)) {
    throw new Error(`Journal file missing '${marker}' section`);
  }

  // Find the marker and replace the placeholder with actual critique
  const updated = content.replace(
    `${marker}\n<!-- Filled by gauntlet paste -->`,
    `${marker}\n\n${critique}`
  );

  // If the replace didn't change anything (no placeholder), just append
  if (updated === content) {
    const parts = content.split(marker);
    const nextSection = parts[1].indexOf("\n## ");
    if (nextSection !== -1) {
      const before = parts[0] + marker + parts[1].substring(0, nextSection);
      const after = parts[1].substring(nextSection);
      await writeFile(filePath, `${before}\n\n${critique}${after}`);
    } else {
      await writeFile(filePath, `${content}\n\n${critique}`);
    }
    return;
  }

  await writeFile(filePath, updated);
}

/**
 * Appends mega prompt to journal under ## Mega Prompt section
 *
 * @param filePath - Path to journal file
 * @param megaPrompt - Generated mega prompt
 */
export async function appendMegaPrompt(
  filePath: string,
  megaPrompt: string
): Promise<void> {
  const content = await readFile(filePath);
  const marker = "## Mega Prompt";

  if (!content.includes(marker)) {
    throw new Error(`Journal file missing '${marker}' section`);
  }

  const updated = content.replace(
    `${marker}\n<!-- Generated and filled by gauntlet start -->`,
    `${marker}\n\n${megaPrompt}`
  );

  await writeFile(filePath, updated);
}

/**
 * Updates YAML frontmatter fields
 *
 * @param filePath - Path to journal file
 * @param updates - Partial frontmatter fields to update
 */
export async function updateFrontmatter(
  filePath: string,
  updates: Partial<JournalEntry>
): Promise<void> {
  const content = await readFile(filePath);
  const parsed = matter(content);

  // Merge updates into existing frontmatter
  const newData = { ...parsed.data, ...updates };

  // Remove 'content' key if it got in there
  delete (newData as Record<string, unknown>).content;

  const updated = matter.stringify(parsed.content, newData);
  await writeFile(filePath, updated);
}

/**
 * Loads the analytics index
 *
 * @returns Array of index entries
 */
export async function loadIndex(): Promise<IndexEntry[]> {
  const indexPath = expandTilde(INDEX_PATH);

  if (!(await fileExists(indexPath))) {
    return [];
  }

  try {
    const content = await readFile(indexPath);
    return JSON.parse(content) as IndexEntry[];
  } catch {
    return [];
  }
}

/**
 * Saves an entry to the analytics index
 *
 * @param entry - Index entry to save
 */
export async function saveIndexEntry(entry: IndexEntry): Promise<void> {
  const index = await loadIndex();

  // Replace existing entry for same date or append
  const existingIdx = index.findIndex((e) => e.date === entry.date);
  if (existingIdx !== -1) {
    index[existingIdx] = entry;
  } else {
    index.push(entry);
  }

  // Sort by date descending (newest first)
  index.sort((a, b) => b.date.localeCompare(a.date));

  const indexPath = expandTilde(INDEX_PATH);
  await writeFile(indexPath, JSON.stringify(index, null, 2));
}

/**
 * Lists all journal files sorted by date (newest first)
 *
 * @param journalDir - Journal directory
 * @returns Array of full file paths
 */
export async function listJournals(journalDir: string): Promise<string[]> {
  const dir = expandTilde(journalDir);
  const files = await listFiles(dir, (f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f));

  // Sort by filename (date) descending
  files.sort((a, b) => b.localeCompare(a));

  return files.map((f) => join(dir, f));
}

/**
 * Gets the N most recent journal entries
 *
 * @param journalDir - Journal directory
 * @param count - Number of entries to get
 * @returns Array of parsed journal entries (most recent first)
 */
export async function getRecentJournals(
  journalDir: string,
  count: number
): Promise<JournalEntry[]> {
  const files = await listJournals(journalDir);
  const recent = files.slice(0, count);

  const entries: JournalEntry[] = [];
  for (const file of recent) {
    try {
      const entry = await readJournal(file);
      entries.push(entry);
    } catch {
      // Skip unreadable files
    }
  }

  return entries;
}
