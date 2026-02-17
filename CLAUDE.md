# Gauntlet - Daily Architecture Training CLI

## Project Overview
A command-line tool for daily architecture thinking practice (20-30 minutes/day). Helps engineers develop systems design skills and learn to direct AI agents effectively.

**Core workflow:**
1. CLI generates a scenario and opens editor for user's architectural response
2. CLI creates a "mega prompt" (scenario + user answer + history context)
3. User pastes mega prompt into ChatGPT/Claude (using existing subscription)
4. User pastes critique back into CLI
5. CLI saves everything as structured markdown with frontmatter for future reference

## Tech Stack
- **Language:** Node.js + TypeScript
- **CLI Framework:** Commander
- **UI:** Inquirer (interactive prompts), Chalk (colors)
- **File Handling:** gray-matter (YAML frontmatter), date-fns (dates)
- **System Integration:** clipboardy (clipboard), open (browser URLs)
- **Validation:** Zod
- **Testing:** Vitest

## Key Design Decisions

### No API Calls (Copy/Paste Workflow)
- Leverages user's existing ChatGPT/Claude subscription
- No API keys or costs
- Clipboard integration for frictionless copy/paste

### Local-First Architecture
- All data stored in ~/.gauntlet/ and ~/ArchitectJournal/
- Markdown files with YAML frontmatter for portability
- JSON index for quick lookups
- No cloud dependencies

### Deterministic Scenario Rotation
- Date-based hashing ensures same scenario per day
- Tracks recently used scenarios to avoid repeats
- 40 built-in scenarios across 6 themes

## Project Structure
```
architect-gauntlet/
├── src/
│   ├── cli.ts                 # Main entry point
│   ├── commands/
│   │   ├── start.ts           # gauntlet start
│   │   ├── paste.ts           # gauntlet paste
│   │   └── review.ts          # gauntlet review
│   ├── core/
│   │   ├── config.ts          # Config management
│   │   ├── state.ts           # State management
│   │   ├── journal.ts         # Journal operations
│   │   ├── history.ts         # History loading
│   │   ├── megaprompt.ts      # Mega prompt generation
│   │   └── editor.ts          # Editor integration
│   ├── scenarios/
│   │   ├── index.ts           # Scenario selection
│   │   └── library.ts         # 40 built-in scenarios
│   ├── types/
│   │   └── index.ts           # TypeScript types
│   └── utils/
│       ├── files.ts           # File system utilities
│       ├── prompts.ts         # Inquirer helpers
│       └── clipboard.ts       # Clipboard operations
├── templates/
│   ├── daily-entry.md         # User answer template
│   ├── mega-prompt-claude.txt # Claude mega prompt
│   └── mega-prompt-chatgpt.txt# ChatGPT mega prompt
├── tests/
└── package.json
```

## Current Phase Status

### ✅ Completed Phases
None yet - just started!

### 🚧 Current Phase
**Phase 1: Project Foundation & Setup**
- Creating package.json with dependencies
- Setting up TypeScript configuration
- Defining core types (Config, Scenario, JournalEntry, etc.)
- Implementing file utilities (path expansion, directory creation)
- Writing unit tests for file utilities

### 📋 Next Phases
1. Phase 2: Config & state management
2. Phase 3: Scenario library & selection (40 scenarios across 6 themes)
3. Phase 4: Journal file management (markdown + frontmatter)
4. Phase 5: Editor integration ($EDITOR support)
5. Phase 6: History loading & mega prompt generation
6. Phase 7: Implement `gauntlet start`
7. Phase 8: Implement `gauntlet paste` and `gauntlet review`
8. Phase 9: CLI entry point wiring
9. Phase 10: Templates & documentation
10. Phase 11: End-to-end testing & polish

## Commands

### `gauntlet start`
Runs today's architecture session:
1. Selects today's scenario (deterministic, date-based)
2. Opens editor for user to write architectural response
3. Generates mega prompt with scenario + answer + recent history
4. Copies to clipboard
5. Optionally opens ChatGPT/Claude in browser

### `gauntlet paste`
Captures model critique and saves reflection:
1. Prompts user to paste critique from model
2. Appends to today's journal file
3. Prompts for self-rating (1-5) and reflection bullets
4. Updates index.json for analytics

### `gauntlet review`
Generates weekly synthesis prompt:
1. Loads last 7 journal entries
2. Creates synthesis mega prompt asking model to identify patterns and weaknesses
3. Copies to clipboard

## How to Run Tests
```bash
npm test              # Run all tests
npm test -- --ui      # Run tests with UI
npm test files        # Run specific test file
```

## How to Test End-to-End (Manual)
```bash
# Development mode
npm run dev start

# Production mode
npm run build
npm link
gauntlet start
gauntlet paste
gauntlet review
```

## File Locations
- **Config:** `~/.gauntlet/config.json`
- **State:** `~/.gauntlet/state.json` (used scenario IDs, last session date)
- **Index:** `~/.gauntlet/index.json` (quick lookups by date)
- **Drafts:** `~/.gauntlet/drafts/YYYY-MM-DD.md` (crash recovery)
- **Journal:** `~/ArchitectJournal/YYYY-MM-DD.md` (daily entries)
- **Reviews:** `~/ArchitectJournal/reviews/YYYY-Www.md` (weekly synthesis)

## Scenario Themes
1. **Reliability** - timeouts, retries, backpressure, circuit breakers
2. **Distributed Systems** - queues, workers, idempotency, consistency
3. **Data Modeling** - multi-tenant, migrations, denormalization
4. **Observability** - SLIs/SLOs, tracing, metrics, alerting
5. **Cost & Scaling** - caching, hot paths, sharding
6. **AI Agent Orchestration** - contracts, validation, guardrails

## Notes for Future LLM Instances
- This is a greenfield project built in phases
- Each phase has tests and ends with a git commit
- User is transitioning from frontend to full-stack/backend
- Focus is on learning to direct AI agents, not just coding
- Mega prompts act as Socratic mentors, not just graders
- No API calls - clipboard copy/paste only
