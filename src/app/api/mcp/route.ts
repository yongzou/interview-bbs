import { NextRequest } from 'next/server';
import { createMcpServer } from '@/lib/mcp';
import { validateMcpApiKey } from '@/lib/auth-guard';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // 1. Verify License Key
    const auth = validateMcpApiKey(req);
    if (!auth.valid) {
      return new Response(JSON.stringify({ error: auth.error }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
          'WWW-Authenticate': 'Bearer realm="Interview-Intelligence-MCP"',
        },
      });
    }

    // 2. Handle MCP protocol transport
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
    // 1. Verify License Key
    const auth = validateMcpApiKey(req);
    if (!auth.valid) {
      return new Response(JSON.stringify({ error: auth.error }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
          'WWW-Authenticate': 'Bearer realm="Interview-Intelligence-MCP"',
        },
      });
    }

    // 2. Handle MCP protocol transport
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
