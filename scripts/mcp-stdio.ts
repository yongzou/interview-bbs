import { createMcpServer } from '../src/lib/mcp';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import licenses from '../src/data/licenses.json';

async function main() {
  const args = process.argv.slice(2);
  let key: string | null = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--key' || args[i] === '-k' || args[i] === '--license') {
      key = args[i + 1] || null;
    }
  }

  // Verify license key if specified
  const masterKey = process.env.MCP_MASTER_KEY || 'bbs-master-yong-2026';
  const isValid =
    !key || // Allow default local invocation on author's machine
    key === masterKey ||
    (licenses as any[]).some((l) => l.key === key && l.active);

  if (!isValid) {
    process.stderr.write('Error: Invalid or expired MCP License Key. Please provide a valid license to use this connector.\n');
    process.exit(1);
  }

  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write('Interview BBS MCP Server running on stdio\n');
}

main().catch((err) => {
  process.stderr.write(`Fatal error: ${err}\n`);
  process.exit(1);
});
