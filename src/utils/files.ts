/**
 * File system utilities for the Gauntlet CLI
 */

import { promises as fs } from "fs";
import { homedir } from "os";
import { join, resolve } from "path";

/**
 * Expands ~ to the user's home directory
 *
 * @param filepath - Path that may contain ~
 * @returns Expanded absolute path
 *
 * @example
 * expandTilde("~/ArchitectJournal") // => "/Users/username/ArchitectJournal"
 */
export function expandTilde(filepath: string): string {
  if (filepath.startsWith("~/") || filepath === "~") {
    return filepath.replace("~", homedir());
  }
  return filepath;
}

/**
 * Ensures a directory exists, creating it if necessary
 *
 * @param dirPath - Directory path to ensure exists
 * @returns Promise that resolves when directory exists
 *
 * @example
 * await ensureDir("~/.gauntlet")
 */
export async function ensureDir(dirPath: string): Promise<void> {
  const expanded = expandTilde(dirPath);
  await fs.mkdir(expanded, { recursive: true });
}

/**
 * Checks if a file exists
 *
 * @param filePath - Path to check
 * @returns Promise resolving to true if file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(expandTilde(filePath));
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads a file and returns its contents
 *
 * @param filePath - Path to file
 * @returns Promise resolving to file contents
 */
export async function readFile(filePath: string): Promise<string> {
  return fs.readFile(expandTilde(filePath), "utf-8");
}

/**
 * Writes content to a file, creating parent directories if needed.
 * Retries once on ENOENT to handle rapid create/delete/create cycles on macOS APFS.
 *
 * @param filePath - Path to file
 * @param content - Content to write
 */
export async function writeFile(
  filePath: string,
  content: string
): Promise<void> {
  const expanded = expandTilde(filePath);
  const dir = resolve(expanded, "..");

  try {
    await ensureDir(dir);
    await fs.writeFile(expanded, content, "utf-8");
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code === "ENOENT") {
      // Retry once: macOS APFS can have transient ENOENT after rapid dir ops
      await new Promise((r) => setTimeout(r, 10));
      await ensureDir(dir);
      await fs.writeFile(expanded, content, "utf-8");
    } else {
      throw err;
    }
  }
}

/**
 * Lists files in a directory with optional filtering
 *
 * @param dirPath - Directory to list
 * @param filter - Optional filter function
 * @returns Promise resolving to array of filenames
 */
export async function listFiles(
  dirPath: string,
  filter?: (filename: string) => boolean
): Promise<string[]> {
  const expanded = expandTilde(dirPath);
  try {
    const files = await fs.readdir(expanded);
    return filter ? files.filter(filter) : files;
  } catch {
    return [];
  }
}

/**
 * Gets the absolute path of a file
 *
 * @param filePath - Relative or absolute path
 * @returns Absolute path with ~ expanded
 */
export function getAbsolutePath(filePath: string): string {
  const expanded = expandTilde(filePath);
  return resolve(expanded);
}
