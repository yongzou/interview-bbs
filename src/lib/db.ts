import { Experience, SearchExperiencesQuery, SearchExperiencesResult, SubmitExperienceInput } from '@/types';
import seedData from '@/data/seed-experiences.json';
import { normalizeJobTitleAndLevel } from './parser';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

// Environment variables for Supabase (100% Free tier compatible)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
const supabase = isSupabaseConfigured ? createClient(supabaseUrl!, supabaseKey!) : null;

// Local in-memory repository (initialized with clean seed experiences)
let localExperiences: Experience[] = [...(seedData as Experience[])];

export async function searchExperiences(query: SearchExperiencesQuery): Promise<SearchExperiencesResult> {
  const { company, role, since, until, topic, submitter_id, limit = 20 } = query;

  if (isSupabaseConfigured && supabase) {
    let q = supabase
      .from('experiences')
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
    if (since) {
      q = q.gte('interview_date', since);
    }
    if (until) {
      q = q.lte('interview_date', until);
    }
    if (topic) {
      q = q.or(`title.ilike.%${topic}%,summary.ilike.%${topic}%,tags.cs.{${topic}}`);
    }

    q = q.order('interview_date', { ascending: false, nullsFirst: false }).limit(limit);

    const { data, error, count } = await q;
    if (!error && data) {
      let excludedNoDate = 0;
      if (since || until) {
        let noDateQuery = supabase
          .from('experiences')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'approved')
          .is('interview_date', null);
        if (company) noDateQuery = noDateQuery.eq('company', company.toLowerCase());
        const { count: nullCount } = await noDateQuery;
        excludedNoDate = nullCount || 0;
      }

      return {
        items: data as Experience[],
        total: count || data.length,
        excluded_no_date: excludedNoDate,
        next_cursor: null,
      };
    }
  }

  // Local fallback filtering
  let filtered = localExperiences.filter((item) => item.status === 'approved');

  if (submitter_id) {
    filtered = filtered.filter((item) => item.submitter_id === submitter_id.trim());
  }

  if (company) {
    filtered = filtered.filter((item) => item.company.toLowerCase() === company.toLowerCase());
  }

  if (role) {
    const rLower = role.toLowerCase();
    filtered = filtered.filter((item) => {
      if (rLower === 'swe' || rLower === 'sde' || rLower === '码农' || rLower === 'software engineer' || rLower === 'engineer') {
        return /swe|sde|engineer|software engineer|fde|intern/i.test(item.role);
      }
      return item.role.toLowerCase().includes(rLower);
    });
  }

  let excludedNoDate = 0;
  if (since || until) {
    const beforeDateFilter = filtered;
    filtered = filtered.filter((item) => {
      if (!item.interview_date) {
        return false;
      }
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
        item.summary.toLowerCase().includes(tLower) ||
        item.tags.some((t) => t.toLowerCase().includes(tLower)) ||
        item.questions.some((q) => q.toLowerCase().includes(tLower))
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

export async function addExperience(input: SubmitExperienceInput): Promise<Experience> {
  const comp = input.company.trim().toLowerCase();
  // 二次处理：标准化岗位名称与通用职级
  const { role, level, clean_title } = normalizeJobTitleAndLevel(comp, input.role, input.title);

  const rawHashInput = `${comp}_${role}_${clean_title}_${input.summary}_${JSON.stringify(input.rounds)}`;
  const content_hash = crypto.createHash('sha256').update(rawHashInput).digest('hex');

  const newExp: Experience = {
    id: crypto.randomUUID(),
    company: comp,
    role: role,
    level: input.level || level,
    interview_date: input.interview_date?.trim() || null,
    title: clean_title,
    summary: input.summary.trim(),
    rounds: input.rounds || [],
    questions: input.questions || [],
    leetcode_refs: input.leetcode_refs || [],
    tags: input.tags || [],
    content_hash: content_hash,
    status: 'approved',
    submitter_id: input.submitter_id?.trim() || null,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('experiences').insert(newExp).select().single();
    if (!error && data) {
      return data as Experience;
    }
    console.error('Supabase insert error, falling back to local memory store:', error);
  }

  localExperiences.unshift(newExp);
  return newExp;
}

export async function getExperienceById(id: string): Promise<Experience | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from('experiences').select('*').eq('id', id).single();
    if (data) return data as Experience;
  }
  return localExperiences.find((item) => item.id === id) || null;
}

export async function getCompanyStats(): Promise<{ company: string; count: number }[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from('experiences').select('company').eq('status', 'approved');
    if (data) {
      const counts: Record<string, number> = {};
      for (const row of data) {
        counts[row.company] = (counts[row.company] || 0) + 1;
      }
      return Object.entries(counts).map(([company, count]) => ({ company, count }));
    }
  }

  const counts: Record<string, number> = {};
  for (const item of localExperiences) {
    if (item.status === 'approved') {
      counts[item.company] = (counts[item.company] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count);
}
