/**
 * Editor integration for Gauntlet CLI
 * Opens $EDITOR with a template file, waits for close, returns content
 */

import { spawnSync } from "child_process";
import { tmpdir } from "os";
import { join } from "path";
import { promises as fs } from "fs";
import { format } from "date-fns";
import { ensureDir, readFile, writeFile } from "../utils/files.js";

const DRAFTS_DIR = "~/.gauntlet/drafts";

/**
 * Gets the user's preferred editor from $EDITOR or $VISUAL
 * Falls back to nano if neither is set
 */
function getEditor(): string {
  return process.env.EDITOR || process.env.VISUAL || "nano";
}

/**
 * Opens the user's editor with the given content template
 * Waits for the editor to close and returns the edited content
 *
 * @param template - Initial content to show in editor
 * @param date - Date string for draft backup filename
 * @returns Content the user wrote (or empty string if nothing was written)
 */
export async function openEditor(
  template: string,
  date: string = format(new Date(), "yyyy-MM-dd")
): Promise<string> {
  // Write template to a temp file
  const tmpFile = join(tmpdir(), `gauntlet-${date}-${Date.now()}.md`);
  await fs.writeFile(tmpFile, template, "utf-8");

  // Save draft backup so content is never lost
  await saveDraft(template, date);

  const editor = getEditor();

  // Open editor synchronously (blocks until user closes editor)
  const result = spawnSync(editor, [tmpFile], {
    stdio: "inherit",
    shell: false,
  });

  if (result.error) {
    // Try with shell: true as fallback (for editors specified with args)
    const shellResult = spawnSync(editor, [tmpFile], {
      stdio: "inherit",
      shell: true,
    });

    if (shellResult.error) {
      throw new Error(
        `Failed to open editor '${editor}': ${shellResult.error.message}\n` +
          `Set $EDITOR to your preferred editor (e.g., export EDITOR=vim)`
      );
    }
  }

  // Read the edited content
  try {
    const content = await fs.readFile(tmpFile, "utf-8");

    // Clean up temp file
    await fs.unlink(tmpFile).catch(() => {});

    // Save content to draft (overwrite template with actual content)
    if (content.trim()) {
      await saveDraft(content, date);
    }

    return content;
  } catch {
    throw new Error(`Failed to read edited file: ${tmpFile}`);
  }
}

/**
 * Saves a draft backup to prevent content loss
 *
 * @param content - Content to save as draft
 * @param date - Date string for filename
 */
export async function saveDraft(content: string, date: string): Promise<void> {
  await ensureDir(DRAFTS_DIR);
  const draftPath = join(
    DRAFTS_DIR.replace("~", process.env.HOME || ""),
    `${date}.md`
  );
  await fs.writeFile(draftPath, content, "utf-8");
}

/**
 * Checks if a draft exists for the given date
 *
 * @param date - Date string to check
 * @returns Draft content or null if no draft exists
 */
export async function loadDraft(date: string): Promise<string | null> {
  const draftPath = join(
    DRAFTS_DIR.replace("~", process.env.HOME || ""),
    `${date}.md`
  );

  try {
    return await fs.readFile(draftPath, "utf-8");
  } catch {
    return null;
  }
}

/**
 * Deletes a draft file after it's been committed to the journal
 *
 * @param date - Date string
 */
export async function clearDraft(date: string): Promise<void> {
  const draftPath = join(
    DRAFTS_DIR.replace("~", process.env.HOME || ""),
    `${date}.md`
  );

  try {
    await fs.unlink(draftPath);
  } catch {
    // Draft doesn't exist, that's fine
  }
}
