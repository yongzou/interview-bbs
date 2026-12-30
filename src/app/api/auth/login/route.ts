import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, computeAuthToken, getSitePassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  let password = '';
  try {
    const body = await request.json();
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const expected = getSitePassword();
  if (!password || password !== expected) {
    return NextResponse.json({ error: '密码错误' }, { status: 401 });
  }

  const token = await computeAuthToken(expected);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  return res;
}
