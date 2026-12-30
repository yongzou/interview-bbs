'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { UserPlus, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || '提交失败，请重试');
        setLoading(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            {submitted ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <UserPlus className="w-5 h-5" />}
          </div>
          <h1 className="text-xl font-bold text-slate-900">申请注册账号</h1>
          <p className="text-xs text-slate-500">提交申请后需管理员审批，审批将在 24 小时内完成</p>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 space-y-1">
              <p className="font-semibold">申请已提交</p>
              <p className="text-xs leading-relaxed">
                你的邮箱 <span className="font-mono font-medium">{email}</span> 已进入待审批列表，
                <strong>审批将在 24 小时内完成</strong>。通过后即可使用该邮箱和密码登录。
              </p>
            </div>
            <Link
              href="/login"
              className="block w-full text-center py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition"
            >
              返回登录页
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-slate-600 mb-1">
                邮箱
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-slate-600 mb-1">
                密码（至少 6 位）
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="设置登录密码"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="note" className="block text-xs font-medium text-slate-600 mb-1">
                简单说明（选填）
              </label>
              <textarea
                id="note"
                rows={2}
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：认识你的方式 / 准备哪家公司面试"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {error && (
              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg transition"
            >
              {loading ? '提交中...' : '提交注册申请'}
            </button>

            <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-500">
              已有账号？{' '}
              <Link href="/login" className="text-blue-600 hover:underline font-medium">
                去登录
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
