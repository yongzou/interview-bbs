import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, createSessionToken, verifyAdminPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  let password = '';
  try {
    const body = await request.json();
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: '请求格式无效' }, { status: 400 });
  }

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: '管理员密码错误' }, { status: 401 });
  }

  const token = await createSessionToken({ email: 'admin', role: 'admin' });
  const res = NextResponse.json({ ok: true, role: 'admin' });
  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
