export const AUTH_COOKIE_NAME = 'bbs_auth';

// Temporary fallback used only when SITE_PASSWORD is not configured in Vercel.
// Set SITE_PASSWORD in Vercel Dashboard -> Project Settings -> Environment Variables to override.
const TEMP_FALLBACK_PASSWORD = 'bbs-6e4657b775d6';

export function getSitePassword(): string {
  return process.env.SITE_PASSWORD?.trim() || TEMP_FALLBACK_PASSWORD;
}

export function isUsingTempPassword(): boolean {
  return !process.env.SITE_PASSWORD?.trim();
}

export async function computeAuthToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`interview-bbs-session-v1:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export async function isValidAuthCookie(cookieValue: string | undefined): Promise<boolean> {
  if (!cookieValue) return false;
  const expected = await computeAuthToken(getSitePassword());
  if (cookieValue.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= cookieValue.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
