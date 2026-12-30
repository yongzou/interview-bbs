import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Flame } from 'lucide-react';
import { getAllQuestions, getQuestionById } from '@/lib/questions';
import { formatCompanyLabel } from '@/lib/questions-format';
import QuestionSections from '@/components/QuestionSections';

export function generateStaticParams() {
  return getAllQuestions().map((q) => ({ id: q.id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const item = getQuestionById(decodeURIComponent(params.id));
  if (!item) return { title: 'Question Not Found | Interview BBS' };
  return {
    title: `${item.title} (${formatCompanyLabel(item.company)}) | Interview BBS`,
    description: (item.requirements || []).slice(0, 2).join(' '),
  };
}

export default function QuestionDetailPage({ params }: { params: { id: string } }) {
  const item = getQuestionById(decodeURIComponent(params.id));
  if (!item) notFound();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href={`/?company=${encodeURIComponent(item.company)}`}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            返回 {formatCompanyLabel(item.company)} 题库
          </Link>
          <Link href="/" className="text-sm font-semibold text-slate-900">
            Interview BBS
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <article className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-semibold">
              {formatCompanyLabel(item.company)}
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700">
              {item.category}
            </span>
            {typeof item.freq === 'number' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-50 text-amber-800 font-semibold">
                <Flame className="w-3.5 h-3.5" />
                freq {item.freq}
              </span>
            )}
            {item.role && (
              <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600">
                {item.role}
              </span>
            )}
            {item.level && (
              <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600">
                {item.level}
              </span>
            )}
            {item.leetcode_ref && (
              <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700">
                {item.leetcode_ref}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold text-slate-900 leading-snug">{item.title}</h1>

          {item.sections && item.sections.length > 0 ? (
            <QuestionSections sections={item.sections} />
          ) : (
            <section className="space-y-3 pt-2 border-t border-slate-100">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                Requirements
              </h2>
              <ol className="list-decimal list-inside space-y-2.5 text-base text-slate-800 leading-relaxed">
                {(item.requirements || []).map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ol>
            </section>
          )}

          {(item.tags || []).length > 0 && (
            <section className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200"
                >
                  #{tag}
                </span>
              ))}
            </section>
          )}

          <footer className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex flex-wrap justify-between gap-2">
            <span>ID: {item.id}</span>
            <span>/q/{item.id}</span>
          </footer>
        </article>
      </main>
    </div>
  );
}
