import { QuestionItem, SearchQuestionsQuery, SearchQuestionsResult, SubmitQuestionInput } from '../types';
import seedData from '../data/seed-experiences.json';
import { normalizeJobTitleAndLevel } from './parser';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
const supabase = isSupabaseConfigured ? createClient(supabaseUrl!, supabaseKey!) : null;

const SEED_FILE_PATH = path.join(process.cwd(), 'src', 'data', 'seed-experiences.json');
let localQuestions: QuestionItem[] = [...(seedData as QuestionItem[])];
let lastSeedMtimeMs = 0;

function getLiveLocalQuestions(): QuestionItem[] {
  try {
    if (fs.existsSync(SEED_FILE_PATH)) {
      const stat = fs.statSync(SEED_FILE_PATH);
      if (stat.mtimeMs !== lastSeedMtimeMs) {
        const raw = fs.readFileSync(SEED_FILE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          localQuestions = parsed as QuestionItem[];
          lastSeedMtimeMs = stat.mtimeMs;
        }
      }
    }
  } catch {
    // Fallback to last known in-memory questions
  }
  return localQuestions;
}

export async function searchExperiences(query: SearchQuestionsQuery): Promise<SearchQuestionsResult> {
  const { company, role, category, since, until, topic, submitter_id, limit = 20 } = query;

  if (isSupabaseConfigured && supabase) {
    let q = supabase
      .from('questions')
      .select('*', { count: 'exact' })
      .eq('status', 'approved');

    if (submitter_id) {
      q = q.eq('submitter_id', submitter_id.trim());
    }
    if (company) {
      q = q.eq('company', company.toLowerCase());
    }
    if (role) {
      q = q.ilike('role', `%${role}%`);
    }
    if (category) {
      q = q.eq('category', category);
    }
    if (since) {
      q = q.gte('interview_date', since);
    }
    if (until) {
      q = q.lte('interview_date', until);
    }
    if (topic) {
      q = q.or(`title.ilike.%${topic}%,requirements.cs.{${topic}},tags.cs.{${topic}}`);
    }

    q = q.order('interview_date', { ascending: false, nullsFirst: false }).limit(limit);

    const { data, error, count } = await q;
    if (!error && data) {
      let excludedNoDate = 0;
      if (since || until) {
        let noDateQuery = supabase
          .from('questions')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'approved')
          .is('interview_date', null);
        if (company) noDateQuery = noDateQuery.eq('company', company.toLowerCase());
        const { count: nullCount } = await noDateQuery;
        excludedNoDate = nullCount || 0;
      }

      return {
        items: data as QuestionItem[],
        total: count || data.length,
        excluded_no_date: excludedNoDate,
        next_cursor: null,
      };
    }
  }

  // Local fallback filtering (hot-reloaded from disk when pipeline updates seed-experiences.json)
  let filtered = getLiveLocalQuestions().filter((item) => !item.status || item.status === 'approved');

  if (submitter_id) {
    filtered = filtered.filter((item) => item.submitter_id === submitter_id.trim());
  }

  if (company) {
    const cLower = company.toLowerCase();
    if (cLower === 'openai') {
      filtered = filtered.filter((item) => item.company.toLowerCase() === 'openai' || item.company.toLowerCase() === 'anthropic');
    } else {
      filtered = filtered.filter((item) => item.company.toLowerCase() === cLower);
    }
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
        item.tags.some((t) => t.toLowerCase().includes(tLower)) ||
        item.requirements.some((r) => r.toLowerCase().includes(tLower))
      );
    });
  }

  filtered.sort((a, b) => {
    if (!a.interview_date) return 1;
    if (!b.interview_date) return -1;
    return b.interview_date.localeCompare(a.interview_date);
  });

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

  const newQuestion: QuestionItem = {
    id: crypto.randomUUID(),
    company: comp,
    role: role,
    level: input.level || level,
    category: input.category || 'Coding',
    title: input.title.trim(),
    requirements: input.requirements || [],
    leetcode_ref: input.leetcode_ref || null,
    tags: input.tags || [],
    content_hash: content_hash,
    status: 'approved',
    interview_date: input.interview_date?.trim() || null,
    submitter_id: input.submitter_id?.trim() || null,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('questions').insert(newQuestion).select().single();
    if (!error && data) {
      return data as QuestionItem;
    }
  }

  const current = getLiveLocalQuestions();
  current.unshift(newQuestion);
  try {
    fs.writeFileSync(SEED_FILE_PATH, JSON.stringify(current, null, 2), 'utf-8');
    lastSeedMtimeMs = fs.statSync(SEED_FILE_PATH).mtimeMs;
  } catch {}
  return newQuestion;
}

export async function getExperienceById(id: string): Promise<QuestionItem | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from('questions').select('*').eq('id', id).single();
    if (data) return data as QuestionItem;
  }
  return getLiveLocalQuestions().find((item) => item.id === id) || null;
}

export async function getCompanyStats(): Promise<{ company: string; count: number }[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from('questions').select('company').eq('status', 'approved');
    if (data) {
      const counts: Record<string, number> = {};
      for (const row of data) {
        counts[row.company] = (counts[row.company] || 0) + 1;
      }
      return Object.entries(counts).map(([company, count]) => ({ company, count }));
    }
  }

  const counts: Record<string, number> = {};
  for (const item of getLiveLocalQuestions()) {
    if (!item.status || item.status === 'approved') {
      counts[item.company] = (counts[item.company] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count);
}
