import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { createAuditServer } from './server.js';

async function main(): Promise<void> {
  const server = createAuditServer();
  const transport = new StdioServerTransport();

  console.error('[INFO] Starting mcp-audit-server v2.0.0 on stdio transport...');
  await server.connect(transport);
}

main().catch((err: unknown) => {
  console.error('[FATAL] MCP server error:', err);
  process.exit(1);
});
