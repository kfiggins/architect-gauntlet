/**
 * Mega prompt generation for Gauntlet CLI
 * Creates the complete prompt to paste into ChatGPT/Claude
 */

import type { MegaPromptData, HistorySummary, Scenario } from "../types/index.js";
import { formatHistoryForPrompt } from "./history.js";

/**
 * The core system instructions for the mega prompt
 * This is the same for both Claude and ChatGPT with minor tuning
 */
const SYSTEM_INSTRUCTIONS = `You are a Staff+ backend architect and AI-orchestration mentor. Your job is to evaluate my architecture answer for today's scenario, help me grow as a systems thinker, and ensure I can effectively direct AI agents to build complex systems.

Your evaluation philosophy:
- Be rigorous but constructive — the goal is to accelerate my learning
- Focus on what I missed, not just what I got right
- Think about real-world production systems, not academic ideals
- Help me build intuition, not just memorize patterns`;

/**
 * The scoring rubric used in both prompt variants
 */
const RUBRIC = `Score each dimension from 0–5:

| Dimension | Description |
|---|---|
| Assumptions | Were your assumptions reasonable and clearly stated? |
| Architecture | Is the design sound, complete, and appropriate for scale? |
| Data Model | Is the data model sensible, normalized where needed, indexed well? |
| Failure Modes | Did you identify key failure scenarios and resiliency strategies? |
| Observability | Did you plan for monitoring, logging, tracing, and alerting? |
| Scaling & Cost | Did you address realistic scaling concerns and cost trade-offs? |
| Tradeoffs | Did you articulate clear tradeoffs and make defensible choices? |
| AI Agent Plan | Did you break this into concrete, validatable steps for AI agents? |`;

/**
 * The output format instructions
 */
const OUTPUT_FORMAT = `Please structure your critique exactly as follows:

---

## Scored Rubric

| Dimension | Score (0-5) | Notes |
|---|---|---|
| Assumptions | X/5 | ... |
| Architecture | X/5 | ... |
| Data Model | X/5 | ... |
| Failure Modes | X/5 | ... |
| Observability | X/5 | ... |
| Scaling & Cost | X/5 | ... |
| Tradeoffs | X/5 | ... |
| AI Agent Plan | X/5 | ... |
| **Overall** | **X/5** | ... |

## What You Missed (Top 5)

1. [Most critical gap]
2. [Second most critical gap]
3. [Third gap]
4. [Fourth gap]
5. [Fifth gap]

## Simplify This

[2-3 bullet points on where the design could be simplified without sacrificing reliability]

## Reference Architecture

[A cleaner, more complete architecture in bullet form — what a Staff+ engineer would design]

## 3 Drills for Tomorrow

Based on your weaknesses today:
1. [Specific drill to address gap #1]
2. [Specific drill to address gap #2]
3. [Specific drill to address gap #3]

## Memory Update

[5-10 bullets summarizing key lessons from today that you should internalize for future sessions. These will be included in your next prompt as context.]

---`;

/**
 * Generates the mega prompt for Claude
 */
function buildClaudePrompt(data: MegaPromptData): string {
  const historyBlock = formatHistoryForPrompt(data.history);
  const scenario = data.scenario;

  const constraintsList = scenario.constraints.map((c) => `- ${c}`).join("\n");
  const deliverablesList = scenario.deliverables.map((d) => `- ${d}`).join("\n");

  return `${SYSTEM_INSTRUCTIONS}

---

## My Recent Session History

Use this context to track my growth over time and adjust your feedback accordingly:

${historyBlock}

---

## Today's Scenario: ${scenario.title}

**Context:**
${scenario.context}

**Constraints:**
${constraintsList}

**Deliverables (timebox: ${scenario.timebox}):**
${deliverablesList}

**Tags:** ${scenario.tags.join(", ")}

---

## My Answer

${data.userAnswer}

---

## Evaluation Instructions

${RUBRIC}

${OUTPUT_FORMAT}

Note: I'm transitioning from frontend to full-stack backend engineering. I'm working on becoming proficient at systems design, and particularly at directing AI agents to build complex backend systems. Adjust your feedback accordingly — assume I have strong product thinking but am building backend intuition.`;
}

/**
 * Generates the mega prompt for ChatGPT
 * (Slightly adjusted phrasing that works better with GPT's response style)
 */
function buildChatGPTPrompt(data: MegaPromptData): string {
  const historyBlock = formatHistoryForPrompt(data.history);
  const scenario = data.scenario;

  const constraintsList = scenario.constraints.map((c) => `- ${c}`).join("\n");
  const deliverablesList = scenario.deliverables.map((d) => `- ${d}`).join("\n");

  return `Act as a Staff+ backend architect and AI-orchestration mentor. I'm doing a daily architecture training exercise and need you to rigorously evaluate my answer.

${SYSTEM_INSTRUCTIONS}

---

## My Recent Session History (for context on my growth)

${historyBlock}

---

## Today's Architecture Scenario: ${scenario.title}

**Context:**
${scenario.context}

**Constraints:**
${constraintsList}

**Deliverables (timebox: ${scenario.timebox}):**
${deliverablesList}

**Scenario Tags:** ${scenario.tags.join(", ")}

---

## My Answer

${data.userAnswer}

---

## How to Evaluate Me

${RUBRIC}

${OUTPUT_FORMAT}

Context about me: I'm transitioning from frontend to full-stack backend engineering, building systems design intuition, and learning to direct AI agents to build complex backend systems. Be rigorous — I learn more from being pushed than from being reassured.`;
}

/**
 * Generates the weekly review mega prompt
 */
export function generateWeeklyReviewPrompt(
  summaries: HistorySummary[]
): string {
  const historyBlock = summaries
    .map((s, i) => {
      const parts = [`### Session ${i + 1}: ${s.date} — ${s.scenario}`];
      if (s.weaknesses.length > 0)
        parts.push(`- **Missed:** ${s.weaknesses.join("; ")}`);
      if (s.strengths.length > 0)
        parts.push(`- **Strength:** ${s.strengths.join("; ")}`);
      if (s.principle) parts.push(`- **Principle:** ${s.principle}`);
      return parts.join("\n");
    })
    .join("\n\n");

  return `You are a Staff+ backend architect and mentor reviewing my last ${summaries.length} architecture training sessions.

## My Sessions This Week

${historyBlock}

---

## Weekly Review Request

Please provide:

### 1. Recurring Weaknesses
What patterns do you see in what I'm consistently missing? Rank by frequency and impact.

### 2. Surprising Strengths
What am I doing consistently well that I might not even realize?

### 3. Root Cause Analysis
For my top 2-3 weaknesses, what's the likely root cause? (Lack of knowledge? Wrong mental model? Forgetting to consider it?)

### 4. 7-Day Improvement Plan
A specific, actionable plan for the next week. For each day, suggest:
- The type of scenario to focus on
- A specific concept to study (with a concrete resource or topic)
- A drill or exercise to practice

### 5. Updated Principles List
Given this week's sessions, give me an updated list of 10 architecture principles I should keep top of mind. These will go into my "memory" for future sessions.

### 6. Skill Level Assessment
On a scale of 1-10, where do I stand on:
- Systems design fundamentals
- Distributed systems intuition
- Data modeling
- Observability thinking
- AI agent orchestration
- Cost/scaling awareness

Be specific and honest. I learn better from direct feedback than encouragement.`;
}

/**
 * Generates the full mega prompt based on session data and target model
 *
 * @param data - Mega prompt data (scenario, answer, history, model target)
 * @returns Complete mega prompt string ready to copy
 */
export function generateMegaPrompt(data: MegaPromptData): string {
  if (data.modelTarget === "chatgpt") {
    return buildChatGPTPrompt(data);
  }
  return buildClaudePrompt(data);
}
