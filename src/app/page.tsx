'use client';

import React, { useState, useEffect } from 'react';
import { Search, Building2, Calendar, ChevronRight, BookOpen, Terminal, X, Code2, Cpu, PlusCircle, UserCheck } from 'lucide-react';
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
  const [submitterFilter, setSubmitterFilter] = useState('');
  const [results, setResults] = useState<SearchExperiencesResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Experience | null>(null);
  const [showMcpGuide, setShowMcpGuide] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Form states for submission
  const [newCompany, setNewCompany] = useState('Google');
  const [newRole, setNewRole] = useState('SWE');
  const [newLevel, setNewLevel] = useState('L5');
  const [newDate, setNewDate] = useState('2026-11-20');
  const [newSummary, setNewSummary] = useState('');
  const [newRoundName, setNewRoundName] = useState('Round 1: Coding');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newFollowUp, setNewFollowUp] = useState('');
  const [newLcRef, setNewLcRef] = useState('');
  const [mySubmitterId, setMySubmitterId] = useState('');
  const [submitSuccessMsg, setSubmitSuccessMsg] = useState('');

  useEffect(() => {
    fetchExperiences();
  }, [selectedCompany, submitterFilter]);

  async function fetchExperiences() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCompany) params.set('company', selectedCompany);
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
    fetchExperiences();
  }

  async function handleCreateExperience(e: React.FormEvent) {
    e.preventDefault();
    if (!newCompany || !newRole || !newSummary || !newQuestionText) {
      alert('请填写完整：公司、岗位、考题概括与至少一道详细题目');
      return;
    }

    try {
      const payload = {
        company: newCompany,
        role: newRole,
        level: newLevel,
        interview_date: newDate,
        summary: newSummary,
        rounds: [
          {
            name: newRoundName,
            questions: [newQuestionText],
            follow_ups: newFollowUp ? [newFollowUp] : [],
          },
        ],
        questions: [newQuestionText],
        leetcode_refs: newLcRef ? [newLcRef] : [],
        tags: ['community-submitted'],
        submitter_id: mySubmitterId || undefined,
      };

      const res = await fetch('/api/experiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSubmitSuccessMsg('✅ 题目已成功录入公开题库！公开展示 100% 匿名，无任何用户信息展示。');
        fetchExperiences();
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
              公开面经 Agent 知识库
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              100% Free & Open MCP
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            纯净结构化大厂面试真题 · 零第三方杂质 · 原生支持任何人、任何 AI Agent（Muse, Claude, Cursor 等）公开连接与题目更新
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSubmitModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>提交新题目</span>
          </button>

          <button
            onClick={() => setShowMcpGuide(!showMcpGuide)}
            className="flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition"
          >
            <Terminal className="w-4 h-4 text-blue-600" />
            <span>公开 MCP 接入指南</span>
          </button>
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
            本项目完全免费、公开开放。任何人、任何 Agent 都可以通过公开端点直接连接并使用：
          </p>

          <div className="grid md:grid-cols-2 gap-3 my-3">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-xs font-bold text-blue-400 block mb-1">1. 任何远程 Agent (Claude Desktop / Cursor / Web)</span>
              <pre className="text-xs text-emerald-300 font-mono overflow-x-auto">
{`"interview-bbs": {
  "url": "https://your-domain.vercel.app/api/mcp"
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

          <p className="text-xs text-slate-400">
            支持的公开 Tools: <code className="text-amber-300">search_experiences</code>（搜索查题，无用户信息）、<code className="text-amber-300">submit_experience</code>（写功能，更新题目）、<code className="text-amber-300">my_submissions</code>（本人凭识别码调取自己上传的题目）、<code className="text-amber-300">get_experience</code>（完整轮次详情）。
          </p>
        </div>
      )}

      {/* Submitter Filter Bar */}
      {submitterFilter && (
        <div className="mb-4 flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-600" />
            <span>正在查看本人上传的专属题目（识别码: <strong>{submitterFilter}</strong>）</span>
          </div>
          <button
            onClick={() => setSubmitterFilter('')}
            className="text-blue-600 hover:text-blue-800 font-medium underline"
          >
            退出本人视图，返回全量公开题库
          </button>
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

      {/* Company Filter Pills & My Submissions query */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2 items-center">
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

        {/* Quick query for user's own submissions */}
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            placeholder="输入识别码查本人提交..."
            value={mySubmitterId}
            onChange={(e) => setMySubmitterId(e.target.value)}
            className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg w-40 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={() => setSubmitterFilter(mySubmitterId)}
            className="px-3 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
          >
            查我的题
          </button>
        </div>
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
                  <span>查看全套轮次与追问</span>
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

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">向公开题库提交新考题</h3>
                <p className="text-xs text-slate-500">对外 100% 匿名展示，不泄露任何用户信息</p>
              </div>
              <button onClick={() => setShowSubmitModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExperience} className="p-6 overflow-y-auto space-y-4 text-xs">
              {submitSuccessMsg ? (
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-center font-medium">
                  {submitSuccessMsg}
                </div>
              ) : null}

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
                  <label className="block font-semibold text-slate-700 mb-1">岗位与职级 *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      placeholder="SWE / SDE"
                      className="w-2/3 px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      value={newLevel}
                      onChange={(e) => setNewLevel(e.target.value)}
                      placeholder="L5 / E6"
                      className="w-1/3 px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">面试日期</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">您的识别码 (可选)</label>
                  <input
                    type="text"
                    value={mySubmitterId}
                    onChange={(e) => setMySubmitterId(e.target.value)}
                    placeholder="仅用于日后检索自己上传的题"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">题目核心概述 *</label>
                <input
                  type="text"
                  required
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="一句话说明核心考题与考点"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">轮次名称 *</label>
                <input
                  type="text"
                  required
                  value={newRoundName}
                  onChange={(e) => setNewRoundName(e.target.value)}
                  placeholder="如 Round 1: Coding (前缀和) 或 System Design"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">详细题目描述与输入输出 *</label>
                <textarea
                  required
                  rows={4}
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="输入题目要求、输入输出样例、特殊条件约束..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">面试官追问 (Follow-ups)</label>
                <input
                  type="text"
                  value={newFollowUp}
                  onChange={(e) => setNewFollowUp(e.target.value)}
                  placeholder="时空复杂度要求、拓展边界、规模放大..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">相关 LeetCode 题目号 (可选)</label>
                <input
                  type="text"
                  value={newLcRef}
                  onChange={(e) => setNewLcRef(e.target.value)}
                  placeholder="如 1109 Corporate Flight Bookings"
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
                  确认提交到题库
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
