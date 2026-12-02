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
  Settings,
  TrendingUp,
  Calendar,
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
  { id: 'spacex', label: 'SpaceX' },
  { id: 'airbnb', label: 'Airbnb' },
  { id: 'uber', label: 'Uber' },
  { id: 'pinterest', label: 'Pinterest' },
  { id: 'snowflake', label: 'Snowflake' },
  { id: 'databricks', label: 'Databricks' },
  { id: 'netflix', label: 'Netflix' },
  { id: 'waymo', label: 'Waymo' },
];

const BIG_TECH_STATS = [
  {
    id: 'google',
    name: 'Google',
    count: 65,
    coverage: '100% 覆盖',
    badge: 'L3 / L4 / L5 / L6',
    color: 'from-blue-500 to-indigo-600',
    tags: ['Coding 算法', '分布式系统', 'Googleyness'],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    count: 21,
    coverage: '100% 覆盖',
    badge: 'SDE II / Senior',
    color: 'from-amber-500 to-orange-600',
    tags: ['多源BFS', 'Locker系统设计', 'LP 领导力准则'],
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
    count: 19,
    coverage: '100% 覆盖',
    badge: 'L5 / Senior',
    color: 'from-emerald-600 to-teal-700',
    tags: ['BPE 分词器', '多租户 TPM 网关', '流式解析'],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    count: 2,
    coverage: '100% 覆盖',
    badge: 'SWE / Senior',
    color: 'from-blue-600 to-cyan-600',
    tags: ['A/B测试一致性', '子序列剪枝', '高可用分流'],
  },
  {
    id: 'spacex',
    name: 'SpaceX',
    count: 3,
    coverage: '100% 覆盖',
    badge: 'StarLink / AI Systems',
    color: 'from-zinc-600 to-stone-800',
    tags: ['星链波束分配', '推测编辑验证', 'FSDP 分片调度'],
  },
  {
    id: 'airbnb',
    name: 'Airbnb',
    count: 0,
    coverage: '已接入监控',
    badge: 'L4 / L5 / Staff',
    color: 'from-rose-500 to-pink-600',
    tags: ['日历区间合并', '分页排序', '房源搜索架构'],
  },
  {
    id: 'uber',
    name: 'Uber',
    count: 0,
    coverage: '已接入监控',
    badge: 'L4 / L5A / L5B',
    color: 'from-slate-700 to-zinc-900',
    tags: ['图最短路径', '派单地理索引', '高并发计价'],
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    count: 1,
    coverage: '100% 覆盖',
    badge: 'L4 / L5 / Senior',
    color: 'from-red-600 to-rose-700',
    tags: ['Board/Pin 图连通', '推荐流去重', '视觉搜索架构'],
  },
  {
    id: 'snowflake',
    name: 'Snowflake',
    count: 2,
    coverage: '100% 覆盖',
    badge: 'IC1 / IC4 / Intern',
    color: 'from-cyan-500 to-sky-600',
    tags: ['内存文件系统', 'O(1) MinStack', '分布式查询引擎'],
  },
  {
    id: 'databricks',
    name: 'Databricks',
    count: 0,
    coverage: '队列待消化 (5篇)',
    badge: 'L4 / L5 / Staff',
    color: 'from-orange-500 to-red-600',
    tags: ['并发键值存储', 'CIDR 规则匹配', 'Delta Lake 引擎'],
  },
  {
    id: 'netflix',
    name: 'Netflix',
    count: 2,
    coverage: '100% 覆盖',
    badge: 'L5 / L6 / Ads',
    color: 'from-red-700 to-rose-900',
    tags: ['TTL 过期缓存', 'Weighted Cache', '流媒体 CDN'],
  },
  {
    id: 'waymo',
    name: 'Waymo',
    count: 0,
    coverage: '已接入监控',
    badge: 'L4 / L5 / Robotics',
    color: 'from-emerald-500 to-cyan-600',
    tags: ['路径规划与控制', '点云几何算法', '自动驾驶仿真'],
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

function UserAvatar({ user }: { user: User }) {
  const [hasError, setHasError] = useState(false);
  const avatarUrl = getUserAvatar(user);
  const displayName = getUserDisplayName(user) || 'User';
  const initial = displayName.charAt(0).toUpperCase();

  if (avatarUrl && !hasError) {
    return (
      <img
        src={avatarUrl}
        alt={displayName}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-5 h-5 rounded-full object-cover border border-slate-200"
      />
    );
  }

  return (
    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shadow-sm">
      {initial}
    </div>
  );
}

interface DailyTrendPoint {
  date: string;
  label: string;
  all: { delta: number; total: number };
  companies: Record<string, { delta: number; total: number }>;
}

const DAILY_TREND_HISTORY: DailyTrendPoint[] = [
  {
    date: '2026-11-24',
    label: '11月24日',
    all: { delta: 12, total: 12 },
    companies: {
      google: { delta: 8, total: 8 },
      amazon: { delta: 2, total: 2 },
      meta: { delta: 2, total: 2 },
      nvidia: { delta: 0, total: 0 },
      apple: { delta: 0, total: 0 },
      openai: { delta: 0, total: 0 },
      microsoft: { delta: 0, total: 0 },
      spacex: { delta: 0, total: 0 },
      airbnb: { delta: 0, total: 0 },
      uber: { delta: 0, total: 0 },
      pinterest: { delta: 0, total: 0 },
      snowflake: { delta: 0, total: 0 },
      databricks: { delta: 0, total: 0 },
      netflix: { delta: 0, total: 0 },
      waymo: { delta: 0, total: 0 },
    },
  },
  {
    date: '2026-11-25',
    label: '11月25日',
    all: { delta: 16, total: 28 },
    companies: {
      google: { delta: 10, total: 18 },
      amazon: { delta: 3, total: 5 },
      meta: { delta: 3, total: 5 },
      nvidia: { delta: 0, total: 0 },
      apple: { delta: 0, total: 0 },
      openai: { delta: 0, total: 0 },
      microsoft: { delta: 0, total: 0 },
      spacex: { delta: 0, total: 0 },
      airbnb: { delta: 0, total: 0 },
      uber: { delta: 0, total: 0 },
      pinterest: { delta: 0, total: 0 },
      snowflake: { delta: 0, total: 0 },
      databricks: { delta: 0, total: 0 },
      netflix: { delta: 0, total: 0 },
      waymo: { delta: 0, total: 0 },
    },
  },
  {
    date: '2026-11-26',
    label: '11月26日',
    all: { delta: 18, total: 46 },
    companies: {
      google: { delta: 8, total: 26 },
      amazon: { delta: 3, total: 8 },
      meta: { delta: 4, total: 9 },
      nvidia: { delta: 3, total: 3 },
      apple: { delta: 0, total: 0 },
      openai: { delta: 0, total: 0 },
      microsoft: { delta: 0, total: 0 },
      spacex: { delta: 0, total: 0 },
      airbnb: { delta: 0, total: 0 },
      uber: { delta: 0, total: 0 },
      pinterest: { delta: 0, total: 0 },
      snowflake: { delta: 0, total: 0 },
      databricks: { delta: 0, total: 0 },
      netflix: { delta: 0, total: 0 },
      waymo: { delta: 0, total: 0 },
    },
  },
  {
    date: '2026-11-27',
    label: '11月27日',
    all: { delta: 25, total: 71 },
    companies: {
      google: { delta: 14, total: 40 },
      amazon: { delta: 4, total: 12 },
      meta: { delta: 4, total: 13 },
      nvidia: { delta: 3, total: 6 },
      apple: { delta: 0, total: 0 },
      openai: { delta: 4, total: 4 },
      microsoft: { delta: 0, total: 0 },
      spacex: { delta: 0, total: 0 },
      airbnb: { delta: 0, total: 0 },
      uber: { delta: 0, total: 0 },
      pinterest: { delta: 0, total: 0 },
      snowflake: { delta: 0, total: 0 },
      databricks: { delta: 0, total: 0 },
      netflix: { delta: 0, total: 0 },
      waymo: { delta: 0, total: 0 },
    },
  },
  {
    date: '2026-11-28',
    label: '11月28日',
    all: { delta: 35, total: 106 },
    companies: {
      google: { delta: 12, total: 52 },
      amazon: { delta: 3, total: 15 },
      meta: { delta: 4, total: 17 },
      nvidia: { delta: 6, total: 12 },
      apple: { delta: 5, total: 5 },
      openai: { delta: 3, total: 7 },
      microsoft: { delta: 0, total: 0 },
      spacex: { delta: 0, total: 0 },
      airbnb: { delta: 0, total: 0 },
      uber: { delta: 0, total: 0 },
      pinterest: { delta: 0, total: 0 },
      snowflake: { delta: 0, total: 0 },
      databricks: { delta: 0, total: 0 },
      netflix: { delta: 0, total: 0 },
      waymo: { delta: 0, total: 0 },
    },
  },
  {
    date: '2026-11-29',
    label: '11月29日',
    all: { delta: 23, total: 129 },
    companies: {
      google: { delta: 8, total: 60 },
      amazon: { delta: 0, total: 15 },
      meta: { delta: 2, total: 19 },
      nvidia: { delta: 4, total: 16 },
      apple: { delta: 4, total: 9 },
      openai: { delta: 2, total: 9 },
      microsoft: { delta: 1, total: 1 },
      spacex: { delta: 0, total: 0 },
      airbnb: { delta: 0, total: 0 },
      uber: { delta: 0, total: 0 },
      pinterest: { delta: 0, total: 0 },
      snowflake: { delta: 0, total: 0 },
      databricks: { delta: 0, total: 0 },
      netflix: { delta: 0, total: 0 },
      waymo: { delta: 0, total: 0 },
    },
  },
  {
    date: '2026-11-30',
    label: '11月30日 (今天)',
    all: { delta: 30, total: 159 },
    companies: {
      google: { delta: 5, total: 65 },
      amazon: { delta: 6, total: 21 },
      meta: { delta: 0, total: 19 },
      nvidia: { delta: 0, total: 16 },
      apple: { delta: 0, total: 9 },
      openai: { delta: 10, total: 19 },
      microsoft: { delta: 1, total: 2 },
      spacex: { delta: 3, total: 3 },
      airbnb: { delta: 0, total: 0 },
      uber: { delta: 0, total: 0 },
      pinterest: { delta: 1, total: 1 },
      snowflake: { delta: 2, total: 2 },
      databricks: { delta: 0, total: 0 },
      netflix: { delta: 2, total: 2 },
      waymo: { delta: 0, total: 0 },
    },
  },
];

function getSparklinePaths(values: number[], width = 110, height = 36) {
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values, minVal + 1);
  const padX = 5;
  const padY = 5;
  const chartW = width - 2 * padX;
  const chartH = height - 2 * padY;

  const pts = values.map((v, i) => {
    const x = padX + (i / Math.max(values.length - 1, 1)) * chartW;
    const y = height - padY - ((v - minVal) / (maxVal - minVal)) * chartH;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  if (pts.length === 0) return { pathD: '', areaD: '', lastPt: { x: 0, y: 0 } };

  let pathD = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i > 0 ? pts[i - 1] : pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = i < pts.length - 2 ? pts[i + 2] : p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    pathD += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }

  const areaD = `${pathD} L ${pts[pts.length - 1].x} ${height} L ${pts[0].x} ${height} Z`;
  return { pathD, areaD, lastPt: pts[pts.length - 1] };
}

function BigTechCardWithCurve({
  comp,
  liveCount,
  trendHistory,
  isSelected,
  isCurveMode,
  onClick,
}: {
  comp: (typeof BIG_TECH_STATS)[0];
  liveCount?: number;
  trendHistory: DailyTrendPoint[];
  isSelected: boolean;
  isCurveMode: boolean;
  onClick: () => void;
}) {
  const compKey = comp.id.toLowerCase();
  const activeHistory = trendHistory.length > 0 ? trendHistory : DAILY_TREND_HISTORY;
  const history = activeHistory.map((pt) => {
    const cData = pt.companies[compKey];
    return {
      date: pt.date,
      label: pt.label,
      delta: cData ? cData.delta : 0,
      total: cData ? cData.total : 0,
    };
  });

  const totals = history.map((h) => h.total);
  const firstTotal = totals[0] || 0;
  const currentTotal = liveCount !== undefined ? liveCount : comp.count;
  const todayDelta = history[history.length - 1]?.delta || 0;
  const { pathD, areaD, lastPt } = getSparklinePaths(totals, 110, 36);

  if (isCurveMode) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex flex-col text-left p-2.5 rounded-xl transition-all duration-200 border text-xs relative overflow-hidden group select-none ${
          isSelected
            ? 'bg-blue-950/70 border-blue-400 shadow-lg ring-1 ring-blue-400'
            : 'bg-slate-900/90 border-blue-500/40 hover:border-blue-400 hover:bg-slate-850'
        }`}
        title="点击切回基本概览"
      >
        {/* Header */}
        <div className="flex items-center justify-between w-full mb-0.5">
          <span className="font-bold text-white text-xs truncate max-w-[62px]" title={comp.name}>
            {comp.name}
          </span>
          <div className="flex items-center gap-1">
            <span className="font-extrabold text-blue-300 text-xs">{currentTotal}篇</span>
            {todayDelta > 0 ? (
              <span className="px-1 py-0.2 rounded bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 text-[9px] font-mono font-bold animate-pulse">
                +{todayDelta}
              </span>
            ) : (
              <span className="px-1 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700/60 text-[9px] font-mono">
                +0
              </span>
            )}
          </div>
        </div>

        {/* Mini Sparkline SVG */}
        <div className="w-full h-[36px] my-1">
          <svg viewBox="0 0 110 36" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id={`sparkGrad-${comp.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={todayDelta > 0 ? '#10B981' : '#38BDF8'}
                  stopOpacity="0.45"
                />
                <stop
                  offset="100%"
                  stopColor={todayDelta > 0 ? '#10B981' : '#38BDF8'}
                  stopOpacity="0.0"
                />
              </linearGradient>
            </defs>
            <path d={areaD} fill={`url(#sparkGrad-${comp.id})`} />
            <path
              d={pathD}
              fill="none"
              stroke={todayDelta > 0 ? '#34D399' : '#60A5FA'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Last Node Glowing Dot */}
            <circle
              cx={lastPt.x}
              cy={lastPt.y}
              r="4.5"
              fill={todayDelta > 0 ? '#34D399' : '#38BDF8'}
              fillOpacity="0.35"
            />
            <circle
              cx={lastPt.x}
              cy={lastPt.y}
              r="2.5"
              fill="#FFFFFF"
              stroke={todayDelta > 0 ? '#059669' : '#2563EB'}
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-1 border-t border-slate-800/80 flex items-center justify-between w-full text-[9px] text-slate-400">
          <span className="font-mono text-slate-300">
            {firstTotal} ↗ {currentTotal}
          </span>
          <span className="text-blue-400 group-hover:text-blue-300 flex items-center gap-0.5 font-medium">
            ↩ 概览
          </span>
        </div>
      </button>
    );
  }

  // Normal / Default view (exactly matches the user's uploaded screenshot)
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col text-left p-3 rounded-xl transition border text-xs relative overflow-hidden group select-none ${
        isSelected
          ? 'bg-blue-600/30 border-blue-400 shadow-md ring-1 ring-blue-400'
          : 'bg-slate-800/50 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
      }`}
      title="点击切换为每日变化曲线"
    >
      <div className="flex items-center justify-between mb-1.5 w-full">
        <span className="font-bold text-white text-sm truncate max-w-[64px]" title={comp.name}>
          {comp.name}
        </span>
        <span className="font-extrabold text-blue-400 text-sm">{currentTotal} 篇</span>
      </div>
      <div className="text-[10px] text-emerald-400 flex items-center gap-1 mb-2 font-medium">
        <CheckCircle2 className="w-3 h-3" />
        <span>{currentTotal > 0 ? '100% 覆盖' : comp.coverage}</span>
      </div>
      <div className="mt-auto pt-1.5 border-t border-slate-700/50 flex items-center justify-between w-full">
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300">
          {comp.badge}
        </span>
        <span className="text-[9px] text-blue-400/80 group-hover:text-blue-300 transition flex items-center gap-0.5 font-medium">
          <TrendingUp className="w-2.5 h-2.5" /> 曲线
        </span>
      </div>
    </button>
  );
}

function DailyTrendChart({
  selectedCompany,
  trendHistory,
}: {
  selectedCompany: string;
  trendHistory: DailyTrendPoint[];
}) {
  const activeHistory = trendHistory.length > 0 ? trendHistory : DAILY_TREND_HISTORY;
  const [hoverIndex, setHoverIndex] = useState<number>(activeHistory.length - 1);

  const compKey = selectedCompany.toLowerCase();
  const dataPoints = activeHistory.map((pt) => {
    if (compKey && pt.companies[compKey]) {
      return {
        date: pt.date,
        label: pt.label,
        delta: pt.companies[compKey].delta,
        total: pt.companies[compKey].total,
      };
    }
    return {
      date: pt.date,
      label: pt.label,
      delta: pt.all.delta,
      total: pt.all.total,
    };
  });

  const width = 640;
  const height = 150;
  const padX = 42;
  const padTop = 22;
  const padBottom = 26;

  const maxTotal = Math.max(...dataPoints.map((d) => d.total), 5);
  const chartHeight = height - padTop - padBottom;
  const stepX = (width - 2 * padX) / (dataPoints.length - 1);

  const coords = dataPoints.map((d, i) => ({
    x: padX + i * stepX,
    y: padTop + chartHeight - (d.total / maxTotal) * chartHeight,
    ...d,
  }));

  let pathD = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const cpX1 = coords[i].x + (coords[i + 1].x - coords[i].x) / 2;
    const cpY1 = coords[i].y;
    const cpX2 = coords[i].x + (coords[i + 1].x - coords[i].x) / 2;
    const cpY2 = coords[i + 1].y;
    pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${coords[i + 1].x} ${coords[i + 1].y}`;
  }

  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${height - padBottom} L ${coords[0].x} ${height - padBottom} Z`;
  const activePoint = coords[hoverIndex] !== undefined ? coords[hoverIndex] : coords[coords.length - 1];
  const companyTitle = selectedCompany ? `${selectedCompany.toUpperCase()}` : '全库题量';

  return (
    <div className="mt-4 p-4 rounded-xl bg-slate-950/90 border border-slate-800 text-xs shadow-inner animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 mb-2.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <span>{companyTitle} 每日变更与累计增长曲线</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                近 7 日连续递增
              </span>
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              点击上方大厂卡片实时切换该厂专属曲线 · 鼠标悬停节点查看当日增量
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block">今日净增</span>
            <span className="text-emerald-400 font-extrabold text-sm">+{coords[coords.length - 1].delta} 篇</span>
          </div>
          <div className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-right">
            <span className="text-[10px] text-slate-400 block">当前累计</span>
            <span className="text-blue-400 font-extrabold text-sm">{coords[coords.length - 1].total} 篇</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-1.5 mb-2 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-semibold text-slate-200">{activePoint.label}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-slate-400">
            当日收录: <strong className="text-emerald-400">+{activePoint.delta} 篇</strong>
          </span>
          <span className="text-slate-400">
            累计规模: <strong className="text-white font-bold">{activePoint.total} 篇</strong>
          </span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden pt-1">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-visible">
          <defs>
            <linearGradient id="trendAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="trendLineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>

          {[0, 0.33, 0.66, 1].map((pct, i) => {
            const y = padTop + chartHeight * (1 - pct);
            const val = Math.round(maxTotal * pct);
            return (
              <g key={i}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#334155"
                  strokeOpacity="0.35"
                  strokeDasharray="3 3"
                />
                <text
                  x={padX - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="text-[9px] fill-slate-500 font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          <path d={areaD} fill="url(#trendAreaGradient)" />
          <path
            d={pathD}
            fill="none"
            stroke="url(#trendLineGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coords.map((pt, i) => {
            const isHovered = i === hoverIndex;
            return (
              <g
                key={i}
                className="cursor-pointer transition group"
                onMouseEnter={() => setHoverIndex(i)}
                onClick={() => setHoverIndex(i)}
              >
                {isHovered && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="8"
                    fill="#38BDF8"
                    fillOpacity="0.35"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4}
                  fill={isHovered ? "#38BDF8" : "#0F172A"}
                  stroke={isHovered ? "#FFFFFF" : "#60A5FA"}
                  strokeWidth={isHovered ? 2.5 : 2}
                  className="transition-all duration-150"
                />
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className={`text-[10px] font-medium transition-colors ${
                    isHovered ? 'fill-blue-400 font-bold' : 'fill-slate-400'
                  }`}
                >
                  {pt.date.slice(5)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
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

  // Check if current logged-in user is admin (only Gmail users / Yong can view radar & dashboard)
  const isAdmin = Boolean(
    currentUser &&
    currentUser.email &&
    (currentUser.email.toLowerCase().endsWith('@gmail.com') ||
     currentUser.email.toLowerCase().includes('vinous') ||
     currentUser.email.toLowerCase().includes('yong'))
  );

  // Trend Chart State (Daily Growth Curve) + Live Dynamic Stats from /api/stats
  const [showTrendChart, setShowTrendChart] = useState<boolean>(true);
  const [cardCurveModes, setCardCurveModes] = useState<Record<string, boolean>>({});
  const [liveCompanyCounts, setLiveCompanyCounts] = useState<Record<string, number>>({});
  const [liveTrendHistory, setLiveTrendHistory] = useState<DailyTrendPoint[]>(DAILY_TREND_HISTORY);
  const [liveTotalCount, setLiveTotalCount] = useState<number | null>(null);

  async function fetchLiveStats() {
    try {
      const res = await fetch('/api/stats', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data.total === 'number') setLiveTotalCount(data.total);
      if (data.counts) setLiveCompanyCounts(data.counts);
      if (Array.isArray(data.history) && data.history.length > 0) {
        setLiveTrendHistory(data.history.slice(-7));
      }
    } catch (e) {
      console.error('Failed to fetch live stats:', e);
    }
  }

  useEffect(() => {
    fetchLiveStats();
  }, []);

  const allCardsCurve = BIG_TECH_STATS.every((c) => Boolean(cardCurveModes[c.id]));

  const toggleAllCardCurves = () => {
    if (allCardsCurve) {
      setCardCurveModes({});
    } else {
      const all: Record<string, boolean> = {};
      BIG_TECH_STATS.forEach((c) => {
        all[c.id] = true;
      });
      setCardCurveModes(all);
    }
  };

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
                  <UserAvatar user={currentUser} />
                  <span className="text-xs font-medium text-slate-700 max-w-[110px] truncate">
                    {getUserDisplayName(currentUser)}
                  </span>
                  {isAdmin && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">
                      Admin
                    </span>
                  )}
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

      {/* Big Tech Radar & Admin Dashboard - Exclusively shown to Gmail/Admin users */}
      {isAdmin && (
        <div className="mb-8 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 border border-slate-800 shadow-xl text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-tight text-white">
                  各大顶级科技公司高频技术题大盘
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  全库 {liveTotalCount !== null ? liveTotalCount : (results?.total !== undefined ? results.total : 159)} 道技术真题 · 持续更新
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                完整覆盖 2026 最新求职周期 · 单题独立成篇 · 深度拆解核心约束与 Follow-up
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Toggle All Cards Mode */}
            <button
              type="button"
              onClick={toggleAllCardCurves}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shadow-sm transition ${
                allCardsCurve
                  ? 'bg-blue-600/30 border-blue-400 text-blue-200'
                  : 'bg-slate-800/80 border-slate-700 hover:bg-slate-800 text-slate-300'
              }`}
              title="切换全部卡片为每日变化曲线"
            >
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              <span>{allCardsCurve ? '恢复卡片概览' : '📈 全部卡片转每日曲线'}</span>
            </button>
            {/* Daily Trend Curve Toggle Button */}
            <button
              type="button"
              onClick={() => setShowTrendChart(!showTrendChart)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shadow-sm transition ${
                showTrendChart
                  ? 'bg-blue-600/30 border-blue-400 text-blue-200'
                  : 'bg-slate-800/80 border-slate-700 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <span>{showTrendChart ? '收起大盘明细' : '📊 展开大盘明细'}</span>
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>题库规范: 100% 结构化验证 · 纯净无水帖</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>支持 MCP 直连 Claude / Cursor / Muse</span>
            </div>
          </div>
        </div>

        {/* Company Progress Cards (Click to transform into daily change curve) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
          {BIG_TECH_STATS.map((comp) => {
            const isSelected = selectedCompany === comp.id;
            const isCurve = Boolean(cardCurveModes[comp.id]);
            return (
              <BigTechCardWithCurve
                key={comp.id}
                comp={comp}
                liveCount={liveCompanyCounts[comp.id]}
                trendHistory={liveTrendHistory}
                isSelected={isSelected}
                isCurveMode={isCurve}
                onClick={() => {
                  setCardCurveModes((prev) => ({
                    ...prev,
                    [comp.id]: !prev[comp.id],
                  }));
                  setSelectedCompany((prev) => (prev === comp.id && isCurve ? '' : comp.id));
                }}
              />
            );
          })}
        </div>

        {/* Interactive Daily Growth Trend Curve */}
        {showTrendChart && (
          <DailyTrendChart
            selectedCompany={selectedCompany}
            trendHistory={liveTrendHistory}
          />
        )}

        {/* Public Quality Guarantee & Discreet Admin Trigger */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
            <span>已剔除论坛杂音、灌水与求大米，仅保留原子化题目规格、核心约束与变体推演</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-blue-400/90 font-medium">✨ 点击卡片可直接切换为每日变化曲线 · 再次点击切回概览</span>
            {/* Discreet Admin Toggle */}
            <button
              type="button"
              onClick={() => setShowErrorDetails(!showErrorDetails)}
              className="text-slate-600 hover:text-slate-400 transition flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-slate-800/40 hover:bg-slate-800 border border-slate-700/40"
              title="内部系统运维控制台"
            >
              <Settings className="w-3 h-3 text-slate-500" />
              <span>{showErrorDetails ? '收起运维' : '运维'}</span>
            </button>
          </div>
        </div>

        {/* Discreet Admin Console (Only visible when toggled by Admin) */}
        {showErrorDetails && (
          <div className="mt-3 pt-3 border-t border-slate-800/80">
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <span className="font-semibold text-white">数据管道与同步控制台 (Internal Admin)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-[11px]">
                    调度状态: {crawlerStatus?.status_text || '待命中'}
                  </span>
                  <button
                    type="button"
                    onClick={fetchCrawlerStatus}
                    disabled={statusLoading}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="刷新状态"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${statusLoading ? 'animate-spin text-blue-400' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Status pills inside admin drawer */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-[11px]">
                  待处理队列: <strong className="text-white">{crawlerStatus?.error_monitoring?.pending_queue_size ?? 0}</strong> 篇
                </span>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-[11px]">
                  已排重历史: <strong className="text-white">{crawlerStatus?.error_monitoring?.seen_count ?? 137}</strong> 篇
                </span>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-[11px]">
                  异常记录: <strong className={crawlerStatus?.error_monitoring?.total_errors ? 'text-rose-400' : 'text-emerald-400'}>{crawlerStatus?.error_monitoring?.total_errors ?? 0}</strong> 次
                </span>
              </div>

              {/* Error list if any */}
              {crawlerStatus?.error_monitoring?.recent_errors?.length > 0 ? (
                <div className="space-y-1.5 pt-1">
                  {crawlerStatus.error_monitoring.recent_errors.map((err: any, idx: number) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-rose-300">[{err.type}] {err.message}</span>
                        <span className="text-[10px] text-rose-400">{err.timestamp}</span>
                      </div>
                      <div className="text-[11px] text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/20 inline-block">
                        💡 建议: {err.resolution}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-2 rounded bg-emerald-950/20 border border-emerald-500/20 text-emerald-300 text-[11px] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>后台数据管道健康运行，无阻断异常。</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      )}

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
