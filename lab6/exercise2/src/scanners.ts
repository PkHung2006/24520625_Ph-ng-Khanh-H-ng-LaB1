import * as fs from 'node:fs/promises';
import * as path from 'node:path';

export interface LeakFinding {
  file: string;
  line: number;
  rule: string;
  snippet: string;
}

export interface EnvLeakReport {
  scannedFiles: number;
  leakCount: number;
  findings: LeakFinding[];
}

export interface WcagViolation {
  file: string;
  line: number;
  rule: string;
  snippet: string;
}

export interface WcagAuditReport {
  scannedFiles: number;
  violationCount: number;
  violations: WcagViolation[];
}

const IGNORED_DIRS = new Set(['node_modules', 'dist', '.git', '.next', 'coverage']);

const SOURCE_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.html',
  '.css',
]);

const JSX_EXTENSIONS = new Set(['.tsx', '.jsx']);

const LEAK_RULES: Array<{ name: string; pattern: RegExp }> = [
  { name: 'hardcoded-google-api-key', pattern: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'hardcoded-sk-secret-key', pattern: /sk-[A-Za-z0-9_-]{20,}/ },
  { name: 'hardcoded-aws-access-key', pattern: /AKIA[0-9A-Z]{16}/ },
  {
    name: 'hardcoded-private-key',
    pattern: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/,
  },
  {
    name: 'dead-heroku-endpoint',
    pattern: /https?:\/\/[a-zA-Z0-9.-]+\.herokuapp\.com/i,
  },
];

async function assertDirectoryExists(targetDir: string): Promise<string> {
  const resolved = path.resolve(targetDir);
  const stat = await fs.stat(resolved);
  if (!stat.isDirectory()) {
    throw new Error(`Path is not a directory: ${resolved}`);
  }
  return resolved;
}

async function collectFiles(
  rootDir: string,
  allowedExtensions: Set<string>
): Promise<string[]> {
  const results: string[] = [];

  async function walk(currentDir: string): Promise<void> {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (IGNORED_DIRS.has(entry.name)) continue;

      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile()) {
        if (entry.name === 'package-lock.json') continue;
        const ext = path.extname(entry.name).toLowerCase();
        if (allowedExtensions.has(ext)) {
          results.push(fullPath);
        }
      }
    }
  }

  await walk(rootDir);
  return results;
}

export async function scanEnvLeaks(targetDir: string): Promise<EnvLeakReport> {
  const resolvedDir = await assertDirectoryExists(targetDir);
  const findings: LeakFinding[] = [];

  // Check if .env exists without being gitignored
  const envPath = path.join(resolvedDir, '.env');
  const gitignorePath = path.join(resolvedDir, '.gitignore');
  try {
    await fs.access(envPath);
    let gitignoreContent = '';
    try {
      gitignoreContent = await fs.readFile(gitignorePath, 'utf8');
    } catch {
      gitignoreContent = '';
    }
    const ignoresEnv = gitignoreContent
      .split(/\r?\n/)
      .some((line) => line.trim() === '.env' || line.trim() === '*.env');

    if (!ignoresEnv) {
      findings.push({
        file: path.relative(resolvedDir, envPath),
        line: 1,
        rule: 'unignored-dotenv-file',
        snippet: '.env exists without a matching .env entry in .gitignore',
      });
    }
  } catch {
    // No .env file present in root
  }

  const files = await collectFiles(resolvedDir, SOURCE_EXTENSIONS);

  for (const filePath of files) {
    const content = await fs.readFile(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((lineText, index) => {
      for (const rule of LEAK_RULES) {
        if (rule.pattern.test(lineText)) {
          findings.push({
            file: path.relative(resolvedDir, filePath),
            line: index + 1,
            rule: rule.name,
            snippet: lineText.trim().slice(0, 120),
          });
        }
      }
    });
  }

  return {
    scannedFiles: files.length,
    leakCount: findings.length,
    findings,
  };
}

export async function auditWcagButtons(
  targetDir: string
): Promise<WcagAuditReport> {
  const resolvedDir = await assertDirectoryExists(targetDir);
  const files = await collectFiles(resolvedDir, JSX_EXTENSIONS);
  const violations: WcagViolation[] = [];

  const jsxAttrs = `(?:[^>"'{]|"[^"]*"|'[^']*'|\\{[^}]*\\})*`;
  const clickableDivRegex = new RegExp(`<div\\b${jsxAttrs}\\bonClick\\s*=`);
  const emptyButtonRegex = new RegExp(`<button\\b(${jsxAttrs})>\\s*<\\/button>`);
  const selfClosingButtonRegex = new RegExp(`<button\\b(${jsxAttrs})\\/>`);
  const hasAriaLabelRegex = /\b(?:aria-label|aria-labelledby)\s*=/;

  for (const filePath of files) {
    const content = await fs.readFile(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((lineText, index) => {
      if (clickableDivRegex.test(lineText)) {
        violations.push({
          file: path.relative(resolvedDir, filePath),
          line: index + 1,
          rule: 'clickable-div-anti-pattern',
          snippet: lineText.trim().slice(0, 120),
        });
      }

      const emptyMatch = lineText.match(emptyButtonRegex);
      if (emptyMatch && !hasAriaLabelRegex.test(emptyMatch[1] ?? '')) {
        violations.push({
          file: path.relative(resolvedDir, filePath),
          line: index + 1,
          rule: 'unlabeled-button',
          snippet: lineText.trim().slice(0, 120),
        });
      }

      const selfClosingMatch = lineText.match(selfClosingButtonRegex);
      if (
        selfClosingMatch &&
        !hasAriaLabelRegex.test(selfClosingMatch[1] ?? '')
      ) {
        violations.push({
          file: path.relative(resolvedDir, filePath),
          line: index + 1,
          rule: 'unlabeled-button',
          snippet: lineText.trim().slice(0, 120),
        });
      }
    });
  }

  return {
    scannedFiles: files.length,
    violationCount: violations.length,
    violations,
  };
}
