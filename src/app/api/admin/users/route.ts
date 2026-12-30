import { NextRequest, NextResponse } from 'next/server';
import { loadUsers, saveUsers, toPublicUser, UserStatus } from '@/lib/user-store';

export async function GET() {
  try {
    const users = await loadUsers();
    return NextResponse.json({
      users: users.map(toPublicUser),
    });
  } catch (err) {
    console.error('Admin list users error:', err);
    return NextResponse.json({ error: '读取用户列表失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let email = '';
  let action = '';
  try {
    const body = await request.json();
    email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    action = typeof body?.action === 'string' ? body.action : '';
  } catch {
    return NextResponse.json({ error: '请求格式无效' }, { status: 400 });
  }

  if (!email || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: '参数无效' }, { status: 400 });
  }

  try {
    const users = await loadUsers();
    const target = users.find((u) => u.email === email);
    if (!target) {
      return NextResponse.json({ error: '未找到该用户' }, { status: 404 });
    }

    const nextStatus: UserStatus = action === 'approve' ? 'approved' : 'rejected';
    target.status = nextStatus;
    target.updatedAt = new Date().toISOString();
    await saveUsers(users);

    return NextResponse.json({ ok: true, user: toPublicUser(target) });
  } catch (err) {
    console.error('Admin update user error:', err);
    return NextResponse.json({ error: '更新状态失败' }, { status: 500 });
  }
}
