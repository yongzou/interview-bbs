export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface BbsUser {
  email: string;
  passwordHash: string;
  note: string;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export type PublicBbsUser = Omit<BbsUser, 'passwordHash'>;

const KV_TABLE = 'rememfit_kv';
const KV_KEY = 'interview_bbs:users_v1';

function getSupabaseConfig(): { url: string; key: string } {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for user storage');
  }
  return { url, key };
}

export async function loadUsers(): Promise<BbsUser[]> {
  const { url, key } = getSupabaseConfig();
  const res = await fetch(
    `${url}/rest/v1/${KV_TABLE}?select=value&key=eq.${encodeURIComponent(KV_KEY)}`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
      cache: 'no-store',
    }
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to load users (${res.status}): ${text.slice(0, 200)}`);
  }
  const rows = (await res.json()) as { value?: BbsUser[] }[];
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const val = rows[0]?.value;
  return Array.isArray(val) ? val : [];
}

export async function saveUsers(users: BbsUser[]): Promise<void> {
  const { url, key } = getSupabaseConfig();
  const res = await fetch(`${url}/rest/v1/${KV_TABLE}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({
      key: KV_KEY,
      value: users,
      updated_at: new Date().toISOString(),
    }),
    cache: 'no-store',
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to save users (${res.status}): ${text.slice(0, 200)}`);
  }
}

export function toPublicUser(u: BbsUser): PublicBbsUser {
  return {
    email: u.email,
    note: u.note,
    status: u.status,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  };
}
