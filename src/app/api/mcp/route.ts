import { NextRequest } from 'next/server';
import { createMcpServer } from '@/lib/mcp';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const server = createMcpServer();
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // Stateless mode for serverless/Vercel
    });

    await server.connect(transport);
    const response = await transport.handleRequest(req);
    return response;
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'MCP transport error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function GET(req: NextRequest) {
  try {
    const server = createMcpServer();
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    await server.connect(transport);
    const response = await transport.handleRequest(req);
    return response;
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'MCP transport error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
