import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, createSessionToken, verifyPasswordHash } from '@/lib/auth';
import { loadUsers } from '@/lib/user-store';

export async function POST(request: NextRequest) {
  let email = '';
  let password = '';
  try {
    const body = await request.json();
    email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: '请求格式无效' }, { status: 400 });
  }

  if (!email || !password) {
    return NextResponse.json({ error: '请输入邮箱和密码' }, { status: 400 });
  }

  try {
    const users = await loadUsers();
    const user = users.find((u) => u.email === email);
    if (!user) {
      return NextResponse.json({ error: '邮箱或密码错误' }, { status: 401 });
    }

    const ok = await verifyPasswordHash(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: '邮箱或密码错误' }, { status: 401 });
    }

    if (user.status === 'pending') {
      return NextResponse.json(
        { error: '账号待审批中，审批将在 24 小时内完成' },
        { status: 403 }
      );
    }
    if (user.status === 'rejected') {
      return NextResponse.json({ error: '账号申请未通过审批' }, { status: 403 });
    }

    const token = await createSessionToken({ email: user.email, role: 'user' });
    const res = NextResponse.json({ ok: true, email: user.email });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: '登录校验失败，请稍后重试' }, { status: 500 });
  }
}
