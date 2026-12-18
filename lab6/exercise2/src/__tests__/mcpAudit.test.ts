import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { applyPatchTool } from '../agent/mcpTools.js';
import { MAX_AGENT_STEPS, TOOL_APPROVAL_POLICY } from '../agent/qaAgent.js';
import { auditWcagButtons, scanEnvLeaks } from '../scanners.js';
import { createAuditServer } from '../server.js';

let fixtureDir: string;

beforeAll(async () => {
  fixtureDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lab6-mcp-audit-'));

  // Plant deliberate secret leak, dead Heroku URL, and unignored .env
  await fs.writeFile(path.join(fixtureDir, '.env'), 'SECRET=123\n', 'utf8');
  await fs.writeFile(
    path.join(fixtureDir, 'leaky.ts'),
    [
      'const apiKey = "AIzaSyD1234567890abcdefghijklmnopqrstuvw";',
      'const endpoint = "https://legacy-demo.herokuapp.com/posts";',
    ].join('\n'),
    'utf8'
  );

  // Plant deliberate WCAG violations: clickable <div> and unlabeled <button />
  await fs.writeFile(
    path.join(fixtureDir, 'BadButton.tsx'),
    [
      'export function BadButton() {',
      '  return (',
      '    <div>',
      '      <div className="post__option" onClick={() => {}}>Like</div>',
      '      <button onClick={() => {}} />',
      '    </div>',
      '  );',
      '}',
    ].join('\n'),
    'utf8'
  );
});

afterAll(async () => {
  await fs.rm(fixtureDir, { recursive: true, force: true });
});

describe('Exercise 2 — Custom MCP Server v2 & Bounded ToolLoopAgent', () => {
  it('detects deliberately planted secrets, Heroku URLs, and unignored .env', async () => {
    const report = await scanEnvLeaks(fixtureDir);
    const rules = report.findings.map((f) => f.rule);

    expect(report.leakCount).toBe(3);
    expect(rules).toContain('unignored-dotenv-file');
    expect(rules).toContain('hardcoded-google-api-key');
    expect(rules).toContain('dead-heroku-endpoint');
  });

  it('detects deliberately planted clickable <div> and unlabeled <button>', async () => {
    const report = await auditWcagButtons(fixtureDir);
    const rules = report.violations.map((v) => v.rule);

    expect(report.violationCount).toBe(2);
    expect(rules).toContain('clickable-div-anti-pattern');
    expect(rules).toContain('unlabeled-button');
  });

  it('verifies Exercise 0 frontend passes both env-leak and WCAG button audits with 0 findings', async () => {
    const exercise0Src = path.resolve(process.cwd(), '../exercise0/src');
    const leakReport = await scanEnvLeaks(exercise0Src);
    const wcagReport = await auditWcagButtons(exercise0Src);

    expect(leakReport.leakCount).toBe(0);
    expect(wcagReport.violationCount).toBe(0);
  });

  it('constructs McpServer v2 and enforces bounded steps + HITL approval on mutating tool', () => {
    const server = createAuditServer();
    expect(server).toBeDefined();
    expect(MAX_AGENT_STEPS).toBe(15);
    expect(TOOL_APPROVAL_POLICY.applyPatch).toBe('user-approval');
    expect(applyPatchTool.needsApproval).toBe(true);
  });
});
