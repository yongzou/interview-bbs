'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ShieldCheck, Check, X, LogOut, ArrowRight } from 'lucide-react';

interface UserRow {
  email: string;
  note: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState('');
  const [busyEmail, setBusyEmail] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        setAuthed(false);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || '获取列表失败');
        setAuthed(true);
        return;
      }
      const data = await res.json();
      setUsers(Array.isArray(data?.users) ? data.users : []);
      setAuthed(true);
      setError('');
    } catch {
      setError('网络错误');
      setAuthed(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginError(data?.error || '密码错误');
        setLoggingIn(false);
        return;
      }
      setPassword('');
      await fetchUsers();
    } catch {
      setLoginError('网络错误');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAction = async (email: string, action: 'approve' | 'reject') => {
    setBusyEmail(email);
    setError('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || '操作失败');
      } else {
        await fetchUsers();
      }
    } catch {
      setError('网络错误');
    } finally {
      setBusyEmail(null);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthed(false);
    setUsers([]);
  };

  if (authed === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        加载中...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-800 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">管理员审批后台</h1>
            <p className="text-xs text-slate-500">请输入管理员密码（ADMIN_PASSWORD）</p>
          </div>
          <form onSubmit={handleAdminLogin} className="space-y-3.5">
            <input
              type="password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="输入管理员密码"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {loginError && (
              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition"
            >
              {loggingIn ? '验证中...' : '登录后台'}
            </button>
          </form>
          <div className="text-center text-xs text-slate-500 pt-1">
            <Link href="/login" className="hover:underline">
              返回用户登录
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pending = users.filter((u) => u.status === 'pending');
  const approved = users.filter((u) => u.status === 'approved');
  const rejected = users.filter((u) => u.status === 'rejected');

  const renderSection = (title: string, list: UserRow[], badgeClass: string) => (
    <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">
          {title} <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${badgeClass}`}>{list.length}</span>
        </h2>
      </div>
      {list.length === 0 ? (
        <div className="px-4 py-6 text-xs text-slate-400 text-center">暂无记录</div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {list.map((u) => (
            <li key={u.email} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="text-sm font-semibold text-slate-900 break-all">{u.email}</div>
                {u.note && <p className="text-xs text-slate-600">{u.note}</p>}
                <p className="text-[11px] text-slate-400">
                  提交于 {new Date(u.createdAt).toLocaleString('zh-CN')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {u.status !== 'approved' && (
                  <button
                    type="button"
                    disabled={busyEmail === u.email}
                    onClick={() => handleAction(u.email, 'approve')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    通过
                  </button>
                )}
                {u.status !== 'rejected' && (
                  <button
                    type="button"
                    disabled={busyEmail === u.email}
                    onClick={() => handleAction(u.email, 'reject')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" />
                    拒绝
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-bold">Interview BBS 审批后台</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              进入题库
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              退出
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {error && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}
        {renderSection('待审批', pending, 'bg-amber-100 text-amber-800')}
        {renderSection('已通过', approved, 'bg-emerald-100 text-emerald-800')}
        {renderSection('已拒绝', rejected, 'bg-slate-100 text-slate-600')}
      </main>
    </div>
  );
}
