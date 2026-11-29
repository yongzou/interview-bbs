import { NextRequest } from 'next/server';
import licenses from '@/data/licenses.json';

export interface AuthResult {
  valid: boolean;
  key?: string;
  user?: string;
  error?: string;
}

export function extractApiKey(req: NextRequest): string | null {
  // 1. Check Authorization header: Bearer <key>
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  // 2. Check X-API-Key header
  const xApiKey = req.headers.get('x-api-key');
  if (xApiKey) {
    return xApiKey.trim();
  }

  // 3. Check query parameters (?key=... or ?api_key=... or ?token=...)
  const { searchParams } = new URL(req.url);
  const paramKey =
    searchParams.get('key') ||
    searchParams.get('api_key') ||
    searchParams.get('token');
  if (paramKey) {
    return paramKey.trim();
  }

  return null;
}

export function validateMcpApiKey(req: NextRequest): AuthResult {
  const key = extractApiKey(req);
  if (!key) {
    return {
      valid: false,
      error:
        'Unauthorized: Missing MCP License Key. Access to this Interview Intelligence Connector is restricted. ' +
        'Please provide a valid key via "?key=YOUR_LICENSE_KEY" or Authorization header "Bearer YOUR_LICENSE_KEY".',
    };
  }

  // Check master key from env or default
  const masterKey = process.env.MCP_MASTER_KEY || 'bbs-master-yong-2026';
  if (key === masterKey) {
    return { valid: true, key, user: 'Yong (Master Admin)' };
  }

  // Check env comma-separated keys
  if (process.env.MCP_ACCESS_KEYS) {
    const envKeys = process.env.MCP_ACCESS_KEYS.split(',').map((k) => k.trim());
    if (envKeys.includes(key)) {
      return { valid: true, key, user: 'Authorized Env Licensee' };
    }
  }

  // Check license registry
  const found = (licenses as any[]).find((l) => l.key === key && l.active);
  if (found) {
    return { valid: true, key, user: found.name };
  }

  return {
    valid: false,
    error:
      'Unauthorized: Invalid or expired MCP License Key. ' +
      'Please check your subscription or license status to access the Interview Intelligence Connector.',
  };
}
