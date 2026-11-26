'use client';

import React, { useState, useEffect } from 'react';
import { Search, Building2, Calendar, Tag, ChevronRight, BookOpen, Terminal, X, Code2, Cpu } from 'lucide-react';
import { Experience, SearchExperiencesResult } from '@/types';

const COMPANIES = [
  { id: '', label: '全部公司' },
  { id: 'google', label: 'Google' },
  { id: 'meta', label: 'Meta' },
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
  { id: 'nvidia', label: 'Nvidia' },
];

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [results, setResults] = useState<SearchExperiencesResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Experience | null>(null);
  const [showMcpGuide, setShowMcpGuide] = useState(false);

  useEffect(() => {
    fetchExperiences();
  }, [selectedCompany]);

  async function fetchExperiences() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCompany) params.set('company', selectedCompany);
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
    fetchExperiences();
  }

  const getCompanyColor = (company: string) => {
    switch (company.toLowerCase()) {
      case 'google':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'meta':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'openai':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'anthropic':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'nvidia':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 mb-8 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              面经 Agent 知识库
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-200">
              MCP Enabled
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            纯净结构化大厂面试真题 · 零第三方杂质 · 原生支持 Muse 及各类 AI Agent 自由连接
          </p>
        </div>

        <button
          onClick={() => setShowMcpGuide(!showMcpGuide)}
          className="flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition"
        >
          <Terminal className="w-4 h-4 text-blue-600" />
          <span>Muse / Agent 接入配置</span>
        </button>
      </header>

      {/* MCP Guide Panel */}
      {showMcpGuide && (
        <div className="mb-8 p-5 rounded-xl bg-slate-900 text-slate-100 shadow-md border border-slate-800 text-sm">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-base flex items-center gap-2 text-white">
              <Cpu className="w-4 h-4 text-emerald-400" /> 让 Muse 直接连接本库
            </h3>
            <button onClick={() => setShowMcpGuide(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-slate-300 mb-3">
            在 <code className="bg-slate-800 text-amber-300 px-1 py-0.5 rounded">~/.config/muse/settings.json</code> 的 <code className="bg-slate-800 text-amber-300 px-1 py-0.5 rounded">mcp_servers</code> 中加入：
          </p>
          <pre className="p-3 bg-slate-950 rounded-lg overflow-x-auto text-xs text-emerald-300 font-mono">
{`"interview-bbs": {
  "url": "http://localhost:3000/api/mcp"
}`}
          </pre>
          <p className="mt-3 text-xs text-slate-400">
            连接后在终端问 Muse：<i>“我想看一下 Google 最近 3 个月码农的面经”</i>，Muse 即可直接通过 MCP 调用题库返回详细结构化题目与追问。
          </p>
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
            placeholder="搜题目、考点或岗位（如: Line Sweep, System Design, 动态规划, 二叉树, SWE）..."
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

      {/* Company Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8 items-center">
        <span className="text-xs font-medium text-slate-400 mr-1 flex items-center gap-1">
          <Building2 className="w-3.5 h-3.5" /> 目标公司:
        </span>
        {COMPANIES.map((comp) => {
          const isSelected = selectedCompany === comp.id;
          return (
            <button
              key={comp.id}
              onClick={() => setSelectedCompany(comp.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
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

      {/* Results Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-semibold text-slate-700">
          收录题目列表 {results ? `(${results.total})` : ''}
        </h2>
        {results?.excluded_no_date ? (
          <span className="text-xs text-slate-400">
            （日期过滤已自动避让 {results.excluded_no_date} 条未注明日期的条目）
          </span>
        ) : null}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-12 text-center text-slate-400 text-sm">
          正在检索面经题库...
        </div>
      )}

      {/* Experiences List */}
      {!loading && results && results.items.length === 0 && (
        <div className="py-16 text-center bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500 text-base font-medium">未查询到符合条件的真实面经记录</p>
          <p className="text-slate-400 text-xs mt-1">请尝试更换检索关键词或清空公司筛选</p>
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
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getCompanyColor(
                      item.company
                    )}`}
                  >
                    {item.company.toUpperCase()}
                  </span>
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {item.role} {item.level ? `(${item.level})` : ''}
                  </span>
                </div>

                <div className="flex items-center text-xs text-slate-400 gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{item.interview_date || '未记录日期'}</span>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition mb-2">
                {item.title}
              </h3>

              <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                {item.summary}
              </p>

              {/* Questions List */}
              <div className="space-y-1 mb-3">
                {item.questions.slice(0, 3).map((q, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                    <span className="text-blue-500 font-bold">•</span>
                    <span className="line-clamp-1">{q}</span>
                  </div>
                ))}
              </div>

              {/* Tags & Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.leetcode_refs?.map((ref, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium"
                    >
                      <Code2 className="w-3 h-3" />
                      LC {ref}
                    </span>
                  ))}
                  {item.tags?.slice(0, 3).map((t, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">
                      #{t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1 text-blue-600 font-medium group-hover:translate-x-0.5 transition">
                  <span>查看全套轮次</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getCompanyColor(
                      selectedItem.company
                    )}`}
                  >
                    {selectedItem.company.toUpperCase()}
                  </span>
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {selectedItem.role} {selectedItem.level ? `(${selectedItem.level})` : ''}
                  </span>
                  <span className="text-xs text-slate-400">
                    {selectedItem.interview_date || '未标明日期'}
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

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">核心概要</h4>
                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {selectedItem.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">面试轮次与详细考题</h4>
                <div className="space-y-4">
                  {selectedItem.rounds.map((round, rIdx) => (
                    <div key={rIdx} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <h5 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-600" />
                        {round.name}
                      </h5>

                      <div className="space-y-2 mb-3">
                        {round.questions.map((q, qIdx) => (
                          <div key={qIdx} className="text-xs leading-relaxed text-slate-800 pl-3 border-l-2 border-blue-400">
                            {q}
                          </div>
                        ))}
                      </div>

                      {round.follow_ups && round.follow_ups.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-200/60">
                          <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                            面试官深度追问 (Follow-ups):
                          </span>
                          <ul className="list-disc list-inside space-y-1 text-xs text-slate-700">
                            {round.follow_ups.map((f, fIdx) => (
                              <li key={fIdx}>{f}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
              <span className="font-mono">ID: {selectedItem.id}</span>
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-medium transition"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
