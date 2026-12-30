export const AUTH_COOKIE_NAME = 'bbs_session';

// Temporary fallback used only when ADMIN_PASSWORD is not configured in Vercel.
// Set ADMIN_PASSWORD in Vercel Dashboard -> Project Settings -> Environment Variables to override.
const TEMP_FALLBACK_ADMIN_PASSWORD = 'adm-320e0fb2a06f';

export interface SessionPayload {
  email: string;
  role: 'admin' | 'user';
  exp: number; // unix ms
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || TEMP_FALLBACK_ADMIN_PASSWORD;
}

function getSigningSecret(): string {
  return process.env.SESSION_SECRET?.trim() || `bbs-hmac-v1:${getAdminPassword()}`;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function hmacSign(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(getSigningSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return toBase64Url(new Uint8Array(sig));
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createSessionToken(payload: Omit<SessionPayload, 'exp'>): Promise<string> {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 30, // 30 days
  };
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(full)));
  const sig = await hmacSign(encoded);
  return `${encoded}.${sig}`;
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = await hmacSign(encoded);
  if (!timingSafeEqual(sig, expectedSig)) return null;

  const bytes = fromBase64Url(encoded);
  if (!bytes) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (parsed.role !== 'admin' && parsed.role !== 'user') return null;
    if (typeof parsed.email !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string, existingSalt?: string): Promise<string> {
  const saltBytes = existingSalt ? null : crypto.getRandomValues(new Uint8Array(12));
  const salt = existingSalt || Array.from(saltBytes!).map((b) => b.toString(16).padStart(2, '0')).join('');
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${salt}:${password}`)
  );
  const hashHex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${salt}:${hashHex}`;
}

export async function verifyPasswordHash(password: string, stored: string): Promise<boolean> {
  const idx = stored.indexOf(':');
  if (idx <= 0) return false;
  const salt = stored.slice(0, idx);
  const computed = await hashPassword(password, salt);
  return timingSafeEqual(computed, stored);
}

export function verifyAdminPassword(password: string): boolean {
  const expected = getAdminPassword();
  return Boolean(password) && timingSafeEqual(password, expected);
}
