import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { loadUsers, saveUsers } from '@/lib/user-store';

export async function POST(request: NextRequest) {
  let email = '';
  let password = '';
  let note = '';
  try {
    const body = await request.json();
    email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    password = typeof body?.password === 'string' ? body.password : '';
    note = typeof body?.note === 'string' ? body.note.trim().slice(0, 500) : '';
  } catch {
    return NextResponse.json({ error: '请求格式无效' }, { status: 400 });
  }

  if (!email || !email.includes('@') || email.length > 200) {
    return NextResponse.json({ error: '请填写有效的邮箱地址' }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return NextResponse.json({ error: '密码至少需要 6 位' }, { status: 400 });
  }

  try {
    const users = await loadUsers();
    const existing = users.find((u) => u.email === email);
    if (existing) {
      if (existing.status === 'approved') {
        return NextResponse.json({ error: '该邮箱已开通，请直接登录' }, { status: 409 });
      }
      if (existing.status === 'pending') {
        return NextResponse.json(
          { error: '该邮箱已提交申请，正在待审批中，审批将在 24 小时内完成' },
          { status: 409 }
        );
      }
    }

    const now = new Date().toISOString();
    const passwordHash = await hashPassword(password);
    const updated = users.filter((u) => u.email !== email);
    updated.unshift({
      email,
      passwordHash,
      note,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });
    await saveUsers(updated);

    return NextResponse.json({
      ok: true,
      message: '申请已提交，审批将在 24 小时内完成',
    });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: '保存申请失败，请稍后重试' }, { status: 500 });
  }
}
