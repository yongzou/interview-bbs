import rawQuestions from '@/data/questions-808.json';
import { QuestionItem } from '@/types';

const ALL_QUESTIONS: QuestionItem[] = (rawQuestions as QuestionItem[])
  .filter((item) => !item.status || item.status === 'approved')
  .sort((a, b) => {
    const fa = typeof a.freq === 'number' ? a.freq : -1;
    const fb = typeof b.freq === 'number' ? b.freq : -1;
    if (fb !== fa) return fb - fa;
    const da = a.interview_date || '';
    const db = b.interview_date || '';
    if (db !== da) return db.localeCompare(da);
    return a.title.localeCompare(b.title);
  });

const QUESTION_BY_ID = new Map<string, QuestionItem>(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export function getAllQuestions(): QuestionItem[] {
  return ALL_QUESTIONS;
}

export function getQuestionById(id: string): QuestionItem | null {
  return QUESTION_BY_ID.get(id) || null;
}

export function getCompanyCounts(): { company: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const item of ALL_QUESTIONS) {
    const key = (item.company || '').toLowerCase();
    if (!key) continue;
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count);
}

export function getCategoryCounts(): { category: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const item of ALL_QUESTIONS) {
    const key = item.category || 'Coding';
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}

export function formatCompanyLabel(company: string): string {
  const map: Record<string, string> = {
    openai: 'OpenAI',
    spacex: 'SpaceX',
    google: 'Google',
    anthropic: 'Anthropic',
    roblox: 'Roblox',
    amazon: 'Amazon',
    meta: 'Meta',
    nvidia: 'Nvidia',
    apple: 'Apple',
    snowflake: 'Snowflake',
    netflix: 'Netflix',
    microsoft: 'Microsoft',
    pinterest: 'Pinterest',
  };
  const key = company.toLowerCase();
  return map[key] || key.charAt(0).toUpperCase() + key.slice(1);
}
