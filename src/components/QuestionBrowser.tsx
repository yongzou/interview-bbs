'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, ChevronUp, ExternalLink, Flame, X } from 'lucide-react';
import { QuestionItem } from '@/types';
import { formatCompanyLabel } from '@/lib/questions-format';
import QuestionSections from '@/components/QuestionSections';

interface Props {
  questions: QuestionItem[];
  companyCounts: { company: string; count: number }[];
  categoryCounts: { category: string; count: number }[];
  initialCompany?: string;
  initialCategory?: string;
  initialQuery?: string;
}

const PAGE_SIZE = 50;

export default function QuestionBrowser({
  questions,
  companyCounts,
  categoryCounts,
  initialCompany = '',
  initialCategory = '',
  initialQuery = '',
}: Props) {
  const router = useRouter();
  const [company, setCompany] = useState(initialCompany.toLowerCase());
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const syncUrl = (nextCompany: string, nextCategory: string, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextCompany) params.set('company', nextCompany);
    if (nextCategory) params.set('category', nextCategory);
    if (nextQuery.trim()) params.set('q', nextQuery.trim());
    const qs = params.toString();
    router.replace(qs ? `/?${qs}` : '/', { scroll: false });
  };

  const filtered = useMemo(() => {
    const c = company.trim().toLowerCase();
    const cat = category.trim().toLowerCase();
    const q = query.trim().toLowerCase();

    return questions.filter((item) => {
      if (c && item.company.toLowerCase() !== c) return false;
      if (cat && item.category.toLowerCase() !== cat) return false;
      if (q) {
        const hitTitle = item.title.toLowerCase().includes(q);
        const hitTags = (item.tags || []).some((t) => t.toLowerCase().includes(q));
        const hitLc = (item.leetcode_ref || '').toLowerCase().includes(q);
        if (!hitTitle && !hitTags && !hitLc) return false;
      }
      return true;
    });
  }, [questions, company, category, query]);

  const visible = filtered.slice(0, visibleCount);

  const selectCompany = (next: string) => {
    setCompany(next);
    setVisibleCount(PAGE_SIZE);
    syncUrl(next, category, query);
  };

  const selectCategory = (next: string) => {
    setCategory(next);
    setVisibleCount(PAGE_SIZE);
    syncUrl(company, next, query);
  };

  const onSearchChange = (val: string) => {
    setQuery(val);
    setVisibleCount(PAGE_SIZE);
    syncUrl(company, category, val);
  };

  const clearAll = () => {
    setCompany('');
    setCategory('');
    setQuery('');
    setVisibleCount(PAGE_SIZE);
    router.replace('/', { scroll: false });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
              Interview BBS
            </Link>
            <p className="text-xs text-slate-500">
              静态题库共 <span className="font-semibold text-slate-700">{questions.length}</span> 道题 · 按频次（freq）降序排列
            </p>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜索标题 / tag / LeetCode..."
              className="w-full pl-9 pr-8 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="清空搜索"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {/* Company filters */}
        <section className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => selectCompany('')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                company === ''
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              全部公司 ({questions.length})
            </button>
            {companyCounts.map(({ company: c, count }) => (
              <button
                key={c}
                type="button"
                onClick={() => selectCompany(c)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                  company === c
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {formatCompanyLabel(c)} ({count})
              </button>
            ))}
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => selectCategory('')}
              className={`px-3 py-1 rounded-md text-xs font-medium border transition ${
                category === ''
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              }`}
            >
              全部分类
            </button>
            {categoryCounts.map(({ category: cat, count }) => (
              <button
                key={cat}
                type="button"
                onClick={() => selectCategory(cat)}
                className={`px-3 py-1 rounded-md text-xs font-medium border transition ${
                  category.toLowerCase() === cat.toLowerCase()
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {cat} ({count})
              </button>
            ))}
            {(company || category || query) && (
              <button
                type="button"
                onClick={clearAll}
                className="ml-auto text-xs text-slate-500 hover:text-slate-800 underline"
              >
                重置筛选
              </button>
            )}
          </div>
        </section>

        {/* Count summary */}
        <div className="text-xs text-slate-500">
          当前匹配 <span className="font-semibold text-slate-900">{filtered.length}</span> 道题
          {company ? ` · ${formatCompanyLabel(company)}` : ''}
          {category ? ` · ${category}` : ''}
          {query ? ` · 关键词 "${query}"` : ''}
        </div>

        {/* Question list */}
        <section className="space-y-3">
          {visible.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              没有匹配的题目。
            </div>
          ) : (
            visible.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:border-slate-300 transition"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedId(isOpen ? null : item.id);
                      }
                    }}
                    className="p-4 cursor-pointer flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                          {formatCompanyLabel(item.company)}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {item.category}
                        </span>
                        {typeof item.freq === 'number' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold">
                            <Flame className="w-3 h-3" />
                            freq {item.freq}
                          </span>
                        )}
                        {item.level && (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {item.level}
                          </span>
                        )}
                        {item.leetcode_ref && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                            {item.leetcode_ref}
                          </span>
                        )}
                      </div>
                      <h2 className="text-base font-semibold text-slate-900 leading-snug">
                        {item.title}
                      </h2>
                      {(item.tags || []).length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[11px] px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-100"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 pt-1">
                      <Link
                        href={`/q/${encodeURIComponent(item.id)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50"
                        title="独立链接"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">详情</span>
                      </Link>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-3 border-t border-slate-100 bg-slate-50/70 space-y-3">
                      {item.sections && item.sections.length > 0 ? (
                        <QuestionSections sections={item.sections} compact />
                      ) : (
                        <>
                          <div className="text-xs font-semibold text-slate-600">题目要求 / Requirements</div>
                          <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-800 leading-relaxed">
                            {(item.requirements || []).map((req, idx) => (
                              <li key={idx}>{req}</li>
                            ))}
                          </ol>
                        </>
                      )}
                      <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>{item.role}</span>
                        <Link
                          href={`/q/${encodeURIComponent(item.id)}`}
                          className="text-blue-600 hover:underline"
                        >
                          /q/{item.id}
                        </Link>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>

        {visible.length < filtered.length && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="px-5 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              加载更多（已显示 {visible.length} / {filtered.length}）
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
