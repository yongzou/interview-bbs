import { QuestionItem, SearchQuestionsQuery, SearchQuestionsResult, SubmitQuestionInput } from '../types';
import { getAllQuestions, getCompanyCounts, getQuestionById } from './questions';
import { normalizeJobTitleAndLevel } from './parser';
import crypto from 'crypto';

export async function searchExperiences(query: SearchQuestionsQuery): Promise<SearchQuestionsResult> {
  const { company, role, category, since, until, topic, submitter_id, limit = 50 } = query;

  let filtered = getAllQuestions().slice();

  if (submitter_id) {
    filtered = filtered.filter((item) => item.submitter_id === submitter_id.trim());
  }

  if (company) {
    const cLower = company.toLowerCase();
    filtered = filtered.filter((item) => item.company.toLowerCase() === cLower);
  }

  if (role) {
    const rLower = role.toLowerCase();
    filtered = filtered.filter((item) => {
      if (rLower === 'swe' || rLower === 'sde' || rLower === '码农' || rLower === 'software engineer' || rLower === 'engineer') {
        return /software engineer|swe|sde|engineer/i.test(item.role);
      }
      return item.role.toLowerCase().includes(rLower);
    });
  }

  if (category) {
    filtered = filtered.filter((item) => item.category.toLowerCase() === category.toLowerCase());
  }

  let excludedNoDate = 0;
  if (since || until) {
    const beforeDateFilter = filtered;
    filtered = filtered.filter((item) => {
      if (!item.interview_date) return false;
      if (since && item.interview_date < since) return false;
      if (until && item.interview_date > until) return false;
      return true;
    });
    excludedNoDate = beforeDateFilter.filter((item) => !item.interview_date).length;
  }

  if (topic) {
    const tLower = topic.toLowerCase();
    filtered = filtered.filter((item) => {
      return (
        item.title.toLowerCase().includes(tLower) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(tLower)) ||
        (item.requirements || []).some((r) => r.toLowerCase().includes(tLower)) ||
        (item.leetcode_ref || '').toLowerCase().includes(tLower)
      );
    });
  }

  const sliced = filtered.slice(0, limit);
  return {
    items: sliced,
    total: filtered.length,
    excluded_no_date: excludedNoDate,
    next_cursor: null,
  };
}

export async function addExperience(input: SubmitQuestionInput): Promise<QuestionItem> {
  const comp = input.company.trim().toLowerCase();
  const { role, level } = normalizeJobTitleAndLevel(comp, input.role);
  const rawHashInput = `${comp}_${role}_${input.title}_${JSON.stringify(input.requirements)}`;
  const content_hash = crypto.createHash('sha256').update(rawHashInput).digest('hex');

  return {
    id: crypto.randomUUID(),
    company: comp,
    role,
    level: input.level || level,
    category: input.category || 'Coding',
    title: input.title.trim(),
    requirements: input.requirements || [],
    leetcode_ref: input.leetcode_ref || null,
    tags: input.tags || [],
    content_hash,
    status: 'approved',
    interview_date: input.interview_date?.trim() || null,
    submitter_id: input.submitter_id?.trim() || null,
    created_at: new Date().toISOString(),
  };
}

export async function getExperienceById(id: string): Promise<QuestionItem | null> {
  return getQuestionById(id);
}

export async function getCompanyStats(): Promise<{ company: string; count: number }[]> {
  return getCompanyCounts();
}
