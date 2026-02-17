/**
 * Tests for file utilities
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { homedir } from "os";
import { join } from "path";
import { promises as fs } from "fs";
import {
  expandTilde,
  ensureDir,
  fileExists,
  readFile,
  writeFile,
  listFiles,
  getAbsolutePath,
} from "../../src/utils/files.js";

const TEST_DIR = join(homedir(), ".gauntlet-test");

describe("files.ts", () => {
  beforeEach(async () => {
    // Clean up test directory before each test
    try {
      await fs.rm(TEST_DIR, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, that's fine
    }
  });

  afterEach(async () => {
    // Clean up test directory after each test
    try {
      await fs.rm(TEST_DIR, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, that's fine
    }
  });

  describe("expandTilde", () => {
    it("should expand ~ to home directory", () => {
      const result = expandTilde("~/foo/bar");
      expect(result).toBe(join(homedir(), "foo/bar"));
    });

    it("should expand standalone ~ to home directory", () => {
      const result = expandTilde("~");
      expect(result).toBe(homedir());
    });

    it("should not modify paths without ~", () => {
      const result = expandTilde("/absolute/path");
      expect(result).toBe("/absolute/path");
    });

    it("should not expand ~ in the middle of path", () => {
      const result = expandTilde("/foo/~/bar");
      expect(result).toBe("/foo/~/bar");
    });
  });

  describe("ensureDir", () => {
    it("should create directory if it doesn't exist", async () => {
      const testPath = join(TEST_DIR, "new-dir");
      await ensureDir(testPath);

      const stat = await fs.stat(testPath);
      expect(stat.isDirectory()).toBe(true);
    });

    it("should not fail if directory already exists", async () => {
      await fs.mkdir(TEST_DIR, { recursive: true });

      // Should not throw
      await ensureDir(TEST_DIR);

      const stat = await fs.stat(TEST_DIR);
      expect(stat.isDirectory()).toBe(true);
    });

    it("should create nested directories", async () => {
      const testPath = join(TEST_DIR, "a/b/c/d");
      await ensureDir(testPath);

      const stat = await fs.stat(testPath);
      expect(stat.isDirectory()).toBe(true);
    });

    it("should expand ~ in path", async () => {
      const testPath = `~/.gauntlet-test/expanded`;
      await ensureDir(testPath);

      const expandedPath = join(homedir(), ".gauntlet-test/expanded");
      const stat = await fs.stat(expandedPath);
      expect(stat.isDirectory()).toBe(true);
    });
  });

  describe("fileExists", () => {
    it("should return true for existing file", async () => {
      await ensureDir(TEST_DIR);
      const testFile = join(TEST_DIR, "test.txt");
      await fs.writeFile(testFile, "content");

      const exists = await fileExists(testFile);
      expect(exists).toBe(true);
    });

    it("should return false for non-existent file", async () => {
      const testFile = join(TEST_DIR, "does-not-exist.txt");
      const exists = await fileExists(testFile);
      expect(exists).toBe(false);
    });

    it("should work with ~ paths", async () => {
      await ensureDir(TEST_DIR);
      const testFile = join(TEST_DIR, "test.txt");
      await fs.writeFile(testFile, "content");

      const tildeFile = `~/.gauntlet-test/test.txt`;
      const exists = await fileExists(tildeFile);
      expect(exists).toBe(true);
    });
  });

  describe("readFile", () => {
    it("should read file contents", async () => {
      await ensureDir(TEST_DIR);
      const testFile = join(TEST_DIR, "test.txt");
      const content = "Hello, world!";
      await fs.writeFile(testFile, content);

      const result = await readFile(testFile);
      expect(result).toBe(content);
    });

    it("should work with ~ paths", async () => {
      await ensureDir(TEST_DIR);
      const testFile = join(TEST_DIR, "test.txt");
      const content = "Hello, world!";
      await fs.writeFile(testFile, content);

      const tildeFile = `~/.gauntlet-test/test.txt`;
      const result = await readFile(tildeFile);
      expect(result).toBe(content);
    });
  });

  describe("writeFile", () => {
    it("should write file contents", async () => {
      const testFile = join(TEST_DIR, "test.txt");
      const content = "Hello, world!";

      await writeFile(testFile, content);

      const result = await fs.readFile(testFile, "utf-8");
      expect(result).toBe(content);
    });

    it("should create parent directories if needed", async () => {
      const testFile = join(TEST_DIR, "a/b/c/test.txt");
      const content = "nested file";

      await writeFile(testFile, content);

      const result = await fs.readFile(testFile, "utf-8");
      expect(result).toBe(content);
    });

    it("should work with ~ paths", async () => {
      const tildeFile = `~/.gauntlet-test/test.txt`;
      const content = "tilde path";

      await writeFile(tildeFile, content);

      const expandedFile = join(homedir(), ".gauntlet-test/test.txt");
      const result = await fs.readFile(expandedFile, "utf-8");
      expect(result).toBe(content);
    });
  });

  describe("listFiles", () => {
    it("should list files in directory", async () => {
      await ensureDir(TEST_DIR);
      await fs.writeFile(join(TEST_DIR, "file1.txt"), "");
      await fs.writeFile(join(TEST_DIR, "file2.txt"), "");
      await fs.writeFile(join(TEST_DIR, "file3.md"), "");

      const files = await listFiles(TEST_DIR);
      expect(files).toHaveLength(3);
      expect(files).toContain("file1.txt");
      expect(files).toContain("file2.txt");
      expect(files).toContain("file3.md");
    });

    it("should filter files when filter provided", async () => {
      await ensureDir(TEST_DIR);
      await fs.writeFile(join(TEST_DIR, "file1.txt"), "");
      await fs.writeFile(join(TEST_DIR, "file2.txt"), "");
      await fs.writeFile(join(TEST_DIR, "file3.md"), "");

      const files = await listFiles(TEST_DIR, (name) => name.endsWith(".txt"));
      expect(files).toHaveLength(2);
      expect(files).toContain("file1.txt");
      expect(files).toContain("file2.txt");
    });

    it("should return empty array for non-existent directory", async () => {
      const files = await listFiles(join(TEST_DIR, "does-not-exist"));
      expect(files).toEqual([]);
    });
  });

  describe("getAbsolutePath", () => {
    it("should return absolute path", () => {
      const result = getAbsolutePath("relative/path");
      expect(result).toContain("relative/path");
      expect(result.startsWith("/")).toBe(true);
    });

    it("should expand ~ in path", () => {
      const result = getAbsolutePath("~/foo/bar");
      expect(result).toBe(join(homedir(), "foo/bar"));
    });

    it("should not modify already absolute paths", () => {
      const absolutePath = "/absolute/path";
      const result = getAbsolutePath(absolutePath);
      expect(result).toBe(absolutePath);
    });
  });
});
