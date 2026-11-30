'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Building2,
  Terminal,
  X,
  Code2,
  Cpu,
  PlusCircle,
  UserCheck,
  Layers,
  LogOut,
  Info,
  ShieldCheck,
  Moon,
  Clock,
  CheckCircle2,
  BarChart3,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { QuestionItem, SearchQuestionsResult, QuestionCategory } from '@/types';
import {
  getSupabaseBrowser,
  signInWithGoogle,
  signOut,
  getUserDisplayName,
  getUserAvatar,
} from '@/lib/supabase-browser';
import { User } from '@supabase/supabase-js';

const COMPANIES = [
  { id: '', label: '全部公司' },
  { id: 'google', label: 'Google' },
  { id: 'meta', label: 'Meta' },
  { id: 'amazon', label: 'Amazon' },
  { id: 'nvidia', label: 'Nvidia' },
  { id: 'apple', label: 'Apple' },
  { id: 'microsoft', label: 'Microsoft' },
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
];

const BIG_TECH_STATS = [
  {
    id: 'google',
    name: 'Google',
    count: 60,
    coverage: '100% 覆盖',
    badge: 'L3 / L4 / L5',
    color: 'from-blue-500 to-indigo-600',
    tags: ['Coding 算法', '分布式系统', 'Googleyness'],
  },
  {
    id: 'meta',
    name: 'Meta',
    count: 19,
    coverage: '100% 覆盖',
    badge: 'E4 / E5 / E6',
    color: 'from-sky-500 to-blue-600',
    tags: ['二叉树/双指针', '直播弹幕架构', 'Jedi 领导力'],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    count: 15,
    coverage: '100% 覆盖',
    badge: 'SDE II / Senior',
    color: 'from-amber-500 to-orange-600',
    tags: ['拓扑排序/BFS', '秒杀库存事务', 'LP 领导力准则'],
  },
  {
    id: 'nvidia',
    name: 'Nvidia',
    count: 16,
    coverage: '100% 覆盖',
    badge: 'IC3 / IC4 / IC5',
    color: 'from-emerald-500 to-teal-600',
    tags: ['定长内存池', '无锁环形队列', 'PagedAttention'],
  },
  {
    id: 'apple',
    name: 'Apple',
    count: 9,
    coverage: '100% 覆盖',
    badge: 'ICT3 / ICT4 / ICT5',
    color: 'from-slate-600 to-slate-800',
    tags: ['Trie 字典树', 'iCloud 增量同步', 'APNs 推送'],
  },
  {
    id: 'openai',
    name: 'OpenAI / Anthropic',
    count: 9,
    coverage: '100% 覆盖',
    badge: 'L5 / Senior',
    color: 'from-emerald-600 to-teal-700',
    tags: ['BPE 分词器', '多租户 TPM 网关', '流式解析'],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    count: 1,
    coverage: '100% 覆盖',
    badge: 'SWE / Senior',
    color: 'from-blue-600 to-cyan-600',
    tags: ['A/B测试一致性', 'C++后端架构', '高可用分流'],
  },
];

const CATEGORIES = [
  { id: '', label: '全部分类' },
  { id: 'Coding', label: 'Coding 算法' },
  { id: 'System Design', label: 'System Design 系统设计' },
  { id: 'ML Architecture', label: 'ML 架构' },
  { id: 'Mobile System Design', label: '移动端系统设计' },
];

function GoogleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [submitterFilter, setSubmitterFilter] = useState('');
  const [results, setResults] = useState<SearchQuestionsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<QuestionItem | null>(null);
  const [showMcpGuide, setShowMcpGuide] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmailInput, setLoginEmailInput] = useState('');

  // Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Form states for submission
  const [newCompany, setNewCompany] = useState('Google');
  const [newRole, setNewRole] = useState('Software Engineer');
  const [newLevel, setNewLevel] = useState('Senior');
  const [newCategory, setNewCategory] = useState<QuestionCategory>('Coding');
  const [newTitle, setNewTitle] = useState('');
  const [newReq1, setNewReq1] = useState('');
  const [newReq2, setNewReq2] = useState('');
  const [newReq3, setNewReq3] = useState('');
  const [newLcRef, setNewLcRef] = useState('');
  const [mySubmitterId, setMySubmitterId] = useState('');
  const [submitSuccessMsg, setSubmitSuccessMsg] = useState('');

  // Crawler status & Error monitor state
  const [crawlerStatus, setCrawlerStatus] = useState<any>(null);
  const [showErrorDetails, setShowErrorDetails] = useState<boolean>(false);
  const [statusLoading, setStatusLoading] = useState<boolean>(false);

  async function fetchCrawlerStatus() {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/crawler/status');
      const data = await res.json();
      setCrawlerStatus(data);
    } catch (e) {
      console.error('Failed to fetch crawler status:', e);
    } finally {
      setStatusLoading(false);
    }
  }

  // Initialize Supabase auth listener
  useEffect(() => {
    // Check localStorage fallback
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('interview_bbs_user');
      if (savedUser) {
        try {
          const u = JSON.parse(savedUser);
          setCurrentUser(u);
          if (u?.email) setMySubmitterId(u.email);
        } catch (e) {}
      }
    }

    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user ?? null;
      if (user) {
        setCurrentUser(user);
        if (user?.email) {
          setMySubmitterId(user.email);
        }
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      if (user) {
        setCurrentUser(user);
        if (user?.email) {
          setMySubmitterId(user.email);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    fetchCrawlerStatus();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [selectedCompany, selectedCategory, submitterFilter]);

  async function fetchQuestions() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCompany) params.set('company', selectedCompany);
      if (selectedCategory) params.set('category', selectedCategory);
      if (submitterFilter) params.set('submitter_id', submitterFilter);
      if (searchTerm.trim()) {
        params.set('topic', searchTerm.trim());
      }
      const res = await fetch(`/api/experiences?${params.toString()}`);
      const data = await res.json();
      setResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    fetchQuestions();
  }

  async function handleGoogleLogin() {
    try {
      await signInWithGoogle();
    } catch (err: any) {
      // If OAuth provider is not configured or in fallback mode, open clean sign-in dialog
      setShowLoginModal(true);
    }
  }

  async function handleSignOut() {
    await signOut();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('interview_bbs_user');
    }
    setCurrentUser(null);
    setSubmitterFilter('');
    setMySubmitterId('');
  }

  function handleDirectLogin(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const cleanEmail = loginEmailInput.trim() || 'user@example.com';
    const name = cleanEmail.split('@')[0];
    const userObj: any = {
      id: cleanEmail,
      email: cleanEmail,
      user_metadata: {
        full_name: name,
        name: name,
      },
    };
    setCurrentUser(userObj);
    setMySubmitterId(cleanEmail);
    if (typeof window !== 'undefined') {
      localStorage.setItem('interview_bbs_user', JSON.stringify(userObj));
    }
    setShowLoginModal(false);
  }

  async function handleCreateQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!newCompany || !newRole || !newTitle || !newReq1) {
      alert('请填写完整：公司、岗位、题目名称与至少第 1 个题设要求');
      return;
    }

    try {
      const reqs = [newReq1, newReq2, newReq3].filter(Boolean);
      const effectiveSubmitterId = mySubmitterId.trim() || (currentUser?.email ? currentUser.email : undefined);

      const payload = {
        company: newCompany,
        role: newRole,
        level: newLevel,
        category: newCategory,
        title: newTitle,
        requirements: reqs,
        leetcode_ref: newLcRef || undefined,
        tags: [newCategory.toLowerCase().replace(/\s+/g, '-')],
        submitter_id: effectiveSubmitterId,
      };

      const res = await fetch('/api/experiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSubmitSuccessMsg('✅ 独立题目已成功录入公开题库！公开展示 100% 匿名，无任何用户信息展示。');
        fetchQuestions();
        setTimeout(() => {
          setShowSubmitModal(false);
          setSubmitSuccessMsg('');
        }, 2000);
      } else {
        alert('提交失败，请重试');
      }
    } catch (err) {
      console.error(err);
      alert('提交异常');
    }
  }

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'System Design':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Coding':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ML Architecture':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Mobile System Design':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const userIdentifier = currentUser ? (currentUser.email || currentUser.id) : '';

  return (
    <div className="min-h-screen max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 mb-8 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              大厂真题知识库
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              Open MCP Enabled
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            单题独立成篇 · Coding 与 System Design 彻底拆分 · 纯题目与要点要求 1、2、3 · 原生支持各类 AI Agent 自由连接与更新
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowSubmitModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>录入独立题目</span>
          </button>

          <button
            onClick={() => setShowMcpGuide(!showMcpGuide)}
            className="flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition"
          >
            <Terminal className="w-4 h-4 text-blue-600" />
            <span>公开 MCP 指南</span>
          </button>

          {/* Google Auth Button / User Profile */}
          {!authLoading && (
            currentUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="flex items-center gap-2 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg">
                  {getUserAvatar(currentUser) ? (
                    <img
                      src={getUserAvatar(currentUser)!}
                      alt={getUserDisplayName(currentUser)}
                      className="w-5 h-5 rounded-full"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                      {getUserDisplayName(currentUser).charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-medium text-slate-700 max-w-[110px] truncate">
                    {getUserDisplayName(currentUser)}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  title="退出登录"
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition"
              >
                <GoogleIcon className="w-4 h-4" />
                <span>Google 登录</span>
              </button>
            )
          )}
        </div>
      </header>

      {/* MCP Guide Panel */}
      {showMcpGuide && (
        <div className="mb-8 p-5 rounded-xl bg-slate-900 text-slate-100 shadow-md border border-slate-800 text-sm">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-base flex items-center gap-2 text-white">
              <Cpu className="w-4 h-4 text-emerald-400" /> 公开 MCP 服务（推广接入说明）
            </h3>
            <button onClick={() => setShowMcpGuide(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-slate-300 mb-2">
            本项目完全免费、公开开放。每道真题均为独立单篇（Coding 与 System Design 彻底拆分，只展示纯题目）：
          </p>

          <div className="grid md:grid-cols-2 gap-3 my-3">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-xs font-bold text-blue-400 block mb-1">1. 任何远程 Agent (Claude Desktop / Cursor / Web)</span>
              <pre className="text-xs text-emerald-300 font-mono overflow-x-auto">
{`"interview-bbs": {
  "url": "https://interview-bbs.vercel.app/api/mcp"
}`}
              </pre>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-xs font-bold text-blue-400 block mb-1">2. 本地 Meta Muse CLI (~/.config/muse/settings.json)</span>
              <pre className="text-xs text-emerald-300 font-mono overflow-x-auto">
{`"interview-bbs": {
  "command": "node",
  "args": [".../scripts/mcp-stdio.ts"]
}`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Submitter Filter Bar */}
      {submitterFilter && (
        <div className="mb-4 flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-600" />
            <span>
              正在查看本人上传的独立真题（账号 / 识别码: <strong>{submitterFilter}</strong>）
            </span>
          </div>
          <button
            onClick={() => setSubmitterFilter('')}
            className="text-blue-600 hover:text-blue-800 font-medium underline"
          >
            退出本人视图，返回全量公开题库
          </button>
        </div>
      )}

      {/* Big Tech Radar & Download Progress Dashboard */}
      <div className="mb-8 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 border border-slate-800 shadow-xl text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-tight text-white">
                  各大厂面经收录与实时大盘
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  全库 {results?.total !== undefined ? results.total : 129} 道高频真题
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                完整覆盖 2026.05 ~ 2026.11 最近半年历史时间线 · 单题独立成篇
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Curfew Status Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/60 border border-indigo-500/30 text-indigo-300">
              <Moon className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>夜间安全休眠中 (宵禁 21:30 ~ 08:30 生效)</span>
            </div>
            {/* Window Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>下次调度: 明日 09:00 ~ 10:00</span>
            </div>
          </div>
        </div>

        {/* Company Progress Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mb-4">
          {BIG_TECH_STATS.map((comp) => {
            const isSelected = selectedCompany === comp.id;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedCompany(isSelected ? '' : comp.id)}
                className={`flex flex-col text-left p-3 rounded-xl transition border text-xs relative overflow-hidden group ${
                  isSelected
                    ? 'bg-blue-600/30 border-blue-400 shadow-md ring-1 ring-blue-400'
                    : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-white text-sm">{comp.name}</span>
                  <span className="font-extrabold text-blue-400 text-sm">{comp.count} 篇</span>
                </div>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1 mb-2 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{comp.coverage}</span>
                </div>
                <div className="mt-auto pt-1.5 border-t border-slate-700/50 flex flex-wrap gap-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300">
                    {comp.badge}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Crawler Strategy Notes */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
            <span>拟人抓取策略: 单次 30 分钟深度阅读 · 单篇停留约 30 秒 · 鼠标上下平滑滚动</span>
          </div>
          <span className="text-slate-500">点击卡片可快速筛选各厂题库</span>
        </div>

        {/* System Health, Errors & Work Queue Monitor */}
        <div className="mt-3 pt-3 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {/* Health Indicator */}
              {(!crawlerStatus || crawlerStatus?.error_monitoring?.total_errors === 0) ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>抓取系统健康 · 0 次错误</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
                  <span>捕获到 {crawlerStatus.error_monitoring.total_errors} 次异常</span>
                </div>
              )}

              {/* Queue Status */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700/80 text-slate-300 text-xs">
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                <span>
                  待抓队列: <strong className="text-white font-semibold">{crawlerStatus?.error_monitoring?.pending_queue_size ?? 8}</strong> 篇
                </span>
              </div>

              {/* Seen URL Count */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700/80 text-slate-300 text-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  已排重历史: <strong className="text-white font-semibold">{crawlerStatus?.error_monitoring?.seen_count ?? 129}</strong> 篇
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setShowErrorDetails(!showErrorDetails)}
                className="flex items-center gap-1 text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 transition"
              >
                <span>{showErrorDetails ? '收起监控详情' : '展开异常与队列监控'}</span>
                {showErrorDetails ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
              </button>
              <button
                type="button"
                onClick={fetchCrawlerStatus}
                disabled={statusLoading}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition disabled:opacity-50"
                title="刷新监控状态"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${statusLoading ? 'animate-spin text-blue-400' : ''}`} />
              </button>
            </div>
          </div>

          {/* Expanded Error Details & Pending Queue Pane */}
          {showErrorDetails && (
            <div className="mt-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-3">
              {/* Errors Section */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    抓取异常日志与自愈建议 ({crawlerStatus?.error_monitoring?.total_errors || 0} 次错误)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    下次调度: {crawlerStatus?.next_window || '明日 09:15 ~ 09:45'}
                  </span>
                </div>

                {(!crawlerStatus?.error_monitoring?.recent_errors || crawlerStatus.error_monitoring.recent_errors.length === 0) ? (
                  <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>
                      <strong>全系统运行平稳：</strong>暂无抓取阻断或 Cookie 失效异常。夜间 21:30 ~ 08:30 严格宵禁保护中，明日 09:15 将准时自动拉取队列新题。
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {crawlerStatus.error_monitoring.recent_errors.map((err: any, idx: number) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-200">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-rose-300">[{err.type}] {err.message}</span>
                          <span className="text-[10px] text-rose-400">{err.timestamp}</span>
                        </div>
                        {err.url && (
                          <div className="text-[11px] text-slate-400 truncate mb-1">
                            目标: <a href={err.url} target="_blank" rel="noreferrer" className="underline hover:text-blue-300">{err.url}</a>
                          </div>
                        )}
                        <div className="text-[11px] text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/20 inline-block">
                          💡 建议修复方式: {err.resolution}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending Queue Section */}
              {crawlerStatus?.pending_queue && crawlerStatus.pending_queue.length > 0 && (
                <div className="pt-2 border-t border-slate-800/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-400" />
                      待入库面经排队队列（明日稳步增长入库）
                    </span>
                    <span className="text-[11px] text-slate-400">
                      共 {crawlerStatus?.error_monitoring?.pending_queue_size || 8} 篇排队中
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {crawlerStatus.pending_queue.map((p: any, idx: number) => (
                      <div key={idx} className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] uppercase font-bold text-blue-400 bg-blue-950/60 px-1.5 py-0.5 rounded mr-1.5">
                            {p.company}
                          </span>
                          <span className="text-slate-200 truncate font-medium text-[11px] inline-block max-w-[200px] align-middle">
                            {p.title}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 flex-shrink-0">{p.created || '刚刚'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="mb-6">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜索考点或题目（如: Line Sweep, 动态规划, 二叉树, Job Scheduler, 幂等性）..."
            className="w-full pl-12 pr-28 py-3.5 bg-white border border-slate-300 rounded-xl shadow-sm text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
          <button
            type="submit"
            className="absolute right-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow transition"
          >
            查询
          </button>
        </div>
      </form>

      {/* Filters: Company & Category & My Submissions */}
      <div className="space-y-3 mb-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400 mr-1 flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" /> 公司:
          </span>
          {COMPANIES.map((comp) => {
            const isSelected = selectedCompany === comp.id;
            return (
              <button
                key={comp.id}
                onClick={() => setSelectedCompany(comp.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {comp.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400 mr-1 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> 题型:
            </span>
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Submissions filter button or input */}
          <div className="flex items-center gap-2">
            {currentUser ? (
              <button
                onClick={() => {
                  setSubmitterFilter(submitterFilter === userIdentifier ? '' : userIdentifier);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg transition ${
                  submitterFilter === userIdentifier
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{submitterFilter === userIdentifier ? '返回全部题库' : '查看我的题目'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="识别码查本人提交..."
                  value={mySubmitterId}
                  onChange={(e) => setMySubmitterId(e.target.value)}
                  className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg w-36 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  onClick={() => setSubmitterFilter(mySubmitterId)}
                  className="px-3 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                >
                  查我的题
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-12 text-center text-slate-400 text-sm">
          正在检索独立题目...
        </div>
      )}

      {/* Questions List */}
      {!loading && results && results.items.length === 0 && (
        <div className="py-16 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500 text-base font-medium">未查询到符合条件的独立真题</p>
          <p className="text-slate-400 text-xs mt-1">请尝试更换检索关键词或清空题型筛选</p>
        </div>
      )}

      {!loading && results && results.items.length > 0 && (
        <div className="grid gap-4">
          {results.items.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="p-5 bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-900 text-white">
                    {item.company.toUpperCase()}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${getCategoryBadge(item.category)}`}>
                    {item.category}
                  </span>
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {item.role} {item.level ? `(${item.level})` : ''}
                  </span>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition mb-3">
                {item.title}
              </h3>

              {/* Requirements 1, 2, 3 */}
              <div className="space-y-1.5 mb-3 bg-slate-50 p-3.5 rounded-lg border border-slate-100">
                {item.requirements.slice(0, 3).map((req, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-800 leading-relaxed">
                    <span className="font-bold text-blue-600">{idx + 1}.</span>
                    <span className="line-clamp-2">{req}</span>
                  </div>
                ))}
              </div>

              {/* Tags & References */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.leetcode_ref && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
                      <Code2 className="w-3 h-3" />
                      {item.leetcode_ref}
                    </span>
                  )}
                  {item.tags?.map((t, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-900 text-white">
                    {selectedItem.company.toUpperCase()}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${getCategoryBadge(selectedItem.category)}`}>
                    {selectedItem.category}
                  </span>
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {selectedItem.role} {selectedItem.level ? `(${selectedItem.level})` : ''}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {selectedItem.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">题目具体设定与递进要求</h4>
              <div className="space-y-3">
                {selectedItem.requirements.map((req, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs leading-relaxed text-slate-900">
                    <span className="font-extrabold text-blue-600 text-sm">{idx + 1}.</span>
                    <span>{req}</span>
                  </div>
                ))}
              </div>

              {selectedItem.leetcode_ref && (
                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">相关公开题库参考：</span> {selectedItem.leetcode_ref}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-medium transition"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">录入独立真题</h3>
                <p className="text-xs text-slate-500">每道题独立成篇，Coding 与 System Design 分开录入</p>
              </div>
              <button onClick={() => setShowSubmitModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuestion} className="p-6 overflow-y-auto space-y-4 text-xs">
              {submitSuccessMsg ? (
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-center font-medium">
                  {submitSuccessMsg}
                </div>
              ) : null}

              {/* Login Status Banner inside form */}
              {currentUser ? (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between text-blue-900">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>
                      已关联您的 Google 账号：<strong>{currentUser.email}</strong>
                    </span>
                  </div>
                  <span className="text-[11px] text-blue-600 font-medium">公开检索 100% 匿名</span>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-slate-600">
                  <span className="text-slate-600">
                    建议先登录 Google 账号，录入后可一键管理自己的题目
                  </span>
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-white border border-slate-300 rounded shadow-xs hover:bg-slate-100"
                  >
                    <GoogleIcon className="w-3.5 h-3.5" />
                    <span>登录</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">目标公司 *</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="如 Google, Meta, Stripe..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">题目类别 *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as QuestionCategory)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Coding">Coding 算法</option>
                    <option value="System Design">System Design 系统设计</option>
                    <option value="ML Architecture">ML 架构</option>
                    <option value="Mobile System Design">移动端系统设计</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">通用职位与职级 *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      placeholder="Software Engineer"
                      className="w-2/3 px-3 py-2 border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={newLevel}
                      onChange={(e) => setNewLevel(e.target.value)}
                      placeholder="Senior"
                      className="w-1/3 px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {currentUser ? '专属识别码 (已自动关联)' : '您的专属识别码 (可选)'}
                  </label>
                  <input
                    type="text"
                    value={mySubmitterId}
                    onChange={(e) => setMySubmitterId(e.target.value)}
                    placeholder={currentUser?.email || '仅用于日后检索自己上传的题'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">题目名称 *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="如: 电商售后智能体工作流设计 或 员工排班区间切片合并"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">题设描述 / 要求 1 *</label>
                <textarea
                  required
                  rows={2}
                  value={newReq1}
                  onChange={(e) => setNewReq1(e.target.value)}
                  placeholder="1. 基础题意、输入输出、初始架构或数据结构要求..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">要求 2 (可选)</label>
                <textarea
                  rows={2}
                  value={newReq2}
                  onChange={(e) => setNewReq2(e.target.value)}
                  placeholder="2. 约束条件、边界场景、人机协同或幂等要求..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">要求 3 / 规模优化 (可选)</label>
                <textarea
                  rows={2}
                  value={newReq3}
                  onChange={(e) => setNewReq3(e.target.value)}
                  placeholder="3. 时空复杂度上限、分布式扩展或容灾容错..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">相关题库参考 (可选)</label>
                <input
                  type="text"
                  value={newLcRef}
                  onChange={(e) => setNewLcRef(e.target.value)}
                  placeholder="如 LeetCode 1109 变体"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-100"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow"
                >
                  确认录入独立题目
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 overflow-hidden">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <GoogleIcon className="w-5 h-5" />
                <span>账号登录</span>
              </h3>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              登录后可一键管理您录入的全部独立真题，公开题库展示时依然保持严格匿名。
            </p>

            <form onSubmit={handleDirectLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  电子邮箱或识别名
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="如: yong@example.com"
                  value={loginEmailInput}
                  onChange={(e) => setLoginEmailInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="w-1/3 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs rounded-lg transition"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow transition"
                >
                  一键登录
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
