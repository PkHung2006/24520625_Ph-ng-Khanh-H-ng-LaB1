import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { auditWcagButtons, scanEnvLeaks } from './scanners.js';

const LeakFindingSchema = z.object({
  file: z.string(),
  line: z.number(),
  rule: z.string(),
  snippet: z.string(),
});

const EnvLeakOutputSchema = z.object({
  scannedFiles: z.number(),
  leakCount: z.number(),
  findings: z.array(LeakFindingSchema),
});

const WcagViolationSchema = z.object({
  file: z.string(),
  line: z.number(),
  rule: z.string(),
  snippet: z.string(),
});

const WcagAuditOutputSchema = z.object({
  scannedFiles: z.number(),
  violationCount: z.number(),
  violations: z.array(WcagViolationSchema),
});

export function createAuditServer(): McpServer {
  const server = new McpServer({
    name: 'mcp-audit-server',
    version: '2.0.0',
  });

  // Tool 1: check_env_leaks (MCP v2 server.registerTool)
  server.registerTool(
    'check_env_leaks',
    {
      description:
        'Scans project source files for hardcoded API keys, un-gitignored .env files, or dead Heroku URLs.',
      inputSchema: z.object({
        dir: z.string().min(1),
      }),
      outputSchema: EnvLeakOutputSchema,
      annotations: {
        readOnlyHint: true,
      },
    },
    async ({ dir }) => {
      // Strictly log diagnostics to stderr so stdout remains valid JSON-RPC
      console.error(`[INFO] Scanning directory ${dir} for env leaks...`);
      try {
        const report = await scanEnvLeaks(dir);
        if (report.leakCount > 0) {
          return {
            isError: true,
            content: [
              {
                type: 'text' as const,
                text: `Detected ${report.leakCount} potential secret/endpoint leak(s): ${JSON.stringify(report.findings)}`,
              },
            ],
            structuredContent: { ...report },
          };
        }

        return {
          content: [
            {
              type: 'text' as const,
              text: `Clean: Zero leaked credentials or Heroku URLs across ${report.scannedFiles} file(s).`,
            },
          ],
          structuredContent: { ...report },
        };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          isError: true,
          content: [{ type: 'text' as const, text: `Scan failed: ${message}` }],
        };
      }
    }
  );

  // Tool 2: audit_wcag_buttons (MCP v2 server.registerTool)
  server.registerTool(
    'audit_wcag_buttons',
    {
      description:
        'Scans frontend JSX/TSX components for clickable <div> anti-patterns and unlabeled <button> elements.',
      inputSchema: z.object({
        dir: z.string().min(1),
      }),
      outputSchema: WcagAuditOutputSchema,
      annotations: {
        readOnlyHint: true,
      },
    },
    async ({ dir }) => {
      console.error(`[INFO] Auditing directory ${dir} for WCAG buttons...`);
      try {
        const report = await auditWcagButtons(dir);
        if (report.violationCount > 0) {
          return {
            isError: true,
            content: [
              {
                type: 'text' as const,
                text: `Found ${report.violationCount} WCAG button violation(s): ${JSON.stringify(report.violations)}`,
              },
            ],
            structuredContent: { ...report },
          };
        }

        return {
          content: [
            {
              type: 'text' as const,
              text: `Clean: Zero WCAG button violations across ${report.scannedFiles} JSX/TSX file(s).`,
            },
          ],
          structuredContent: { ...report },
        };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          isError: true,
          content: [{ type: 'text' as const, text: `Audit failed: ${message}` }],
        };
      }
    }
  );

  return server;
}
