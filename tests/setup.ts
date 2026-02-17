/**
 * Global test setup - runs before each test file
 */

import { promises as fs } from "fs";
import { homedir } from "os";
import { join } from "path";

const GAUNTLET_DIR = join(homedir(), ".gauntlet");

// Pre-create the gauntlet directory to avoid ENOENT race conditions on macOS
// Individual tests are responsible for their own cleanup
await fs.mkdir(GAUNTLET_DIR, { recursive: true });
