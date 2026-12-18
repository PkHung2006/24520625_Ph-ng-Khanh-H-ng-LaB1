import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { tool } from 'ai';
import { z } from 'zod';
import { auditWcagButtons, scanEnvLeaks } from '../scanners.js';

export const scanSecretsTool = tool({
  description:
    'Read-only scan of a project directory for hardcoded secrets, unignored .env files, or dead Heroku URLs.',
  inputSchema: z.object({
    dir: z.string().min(1),
  }),
  execute: async ({ dir }) => {
    return await scanEnvLeaks(dir);
  },
});

export const auditWcagTool = tool({
  description:
    'Read-only audit of JSX/TSX files for clickable <div> anti-patterns and unlabeled <button> elements.',
  inputSchema: z.object({
    dir: z.string().min(1),
  }),
  execute: async ({ dir }) => {
    return await auditWcagButtons(dir);
  },
});

// Mutating tool strictly gated behind Human-in-the-Loop approval (needsApproval: true)
export const applyPatchTool = tool({
  description:
    'Applies a targeted text replacement patch to a source file after explicit developer approval.',
  inputSchema: z.object({
    filePath: z.string().min(1),
    target: z.string().min(1),
    replacement: z.string(),
  }),
  needsApproval: true,
  execute: async ({ filePath, target, replacement }) => {
    const resolved = path.resolve(filePath);
    const original = await fs.readFile(resolved, 'utf8');
    if (!original.includes(target)) {
      return {
        applied: false,
        filePath: resolved,
        reason: 'Target snippet not found in file.',
      };
    }

    const updated = original.replace(target, replacement);
    await fs.writeFile(resolved, updated, 'utf8');
    return {
      applied: true,
      filePath: resolved,
    };
  },
});
