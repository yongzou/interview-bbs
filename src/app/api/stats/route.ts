import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const SEED_PATH = path.join(DATA_DIR, 'seed-experiences.json');
const STATS_PATH = path.join(DATA_DIR, 'daily-stats.json');
const PIPELINE_STATUS_PATH = path.join(DATA_DIR, 'pipeline-status.json');

const TRACKED_COMPANIES = [
  'google',
  'amazon',
  'meta',
  'nvidia',
  'apple',
  'openai',
  'microsoft',
  'spacex',
  'airbnb',
  'uber',
  'pinterest',
  'snowflake',
  'databricks',
  'netflix',
  'waymo',
];

export async function GET() {
  try {
    let questions: any[] = [];
    if (fs.existsSync(SEED_PATH)) {
      questions = JSON.parse(fs.readFileSync(SEED_PATH, 'utf-8'));
    }

    const approved = questions.filter((q) => !q.status || q.status === 'approved');
    const counts: Record<string, number> = {};
    for (const key of TRACKED_COMPANIES) {
      counts[key] = 0;
    }
    for (const q of approved) {
      const comp = String(q.company || '').toLowerCase().trim();
      if (comp === 'anthropic') {
        counts['openai'] = (counts['openai'] || 0) + 1;
      } else if (comp) {
        counts[comp] = (counts[comp] || 0) + 1;
      }
    }

    let history: any[] = [];
    let updatedAt = new Date().toISOString();
    if (fs.existsSync(STATS_PATH)) {
      const statsData = JSON.parse(fs.readFileSync(STATS_PATH, 'utf-8'));
      history = Array.isArray(statsData.history) ? statsData.history : [];
      if (statsData.updated_at) updatedAt = statsData.updated_at;
    }

    // Ensure the latest history point always reflects the true live total from seed-experiences.json
    const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
    const [yyyy, mm, dd] = todayStr.split('-');
    const todayLabel = `${parseInt(mm, 10)}月${parseInt(dd, 10)}日 (今天)`;

    if (history.length > 0) {
      const last = history[history.length - 1];
      if (last.date === todayStr) {
        const prev = history.length >= 2 ? history[history.length - 2] : null;
        const prevTotal = prev ? prev.all.total : 0;
        last.label = todayLabel;
        last.all = {
          delta: Math.max(0, approved.length - prevTotal),
          total: approved.length,
        };
        for (const key of TRACKED_COMPANIES) {
          const prevComp = prev?.companies?.[key]?.total ?? 0;
          last.companies[key] = {
            delta: Math.max(0, (counts[key] || 0) - prevComp),
            total: counts[key] || 0,
          };
        }
      } else {
        // Append today's live point dynamically
        const prev = last;
        const companiesToday: Record<string, { delta: number; total: number }> = {};
        for (const key of TRACKED_COMPANIES) {
          const prevComp = prev?.companies?.[key]?.total ?? 0;
          companiesToday[key] = {
            delta: Math.max(0, (counts[key] || 0) - prevComp),
            total: counts[key] || 0,
          };
        }
        history = [
          ...history.slice(-6),
          {
            date: todayStr,
            label: todayLabel,
            all: {
              delta: Math.max(0, approved.length - (prev?.all?.total ?? 0)),
              total: approved.length,
            },
            companies: companiesToday,
          },
        ];
      }
    }

    let pipelineStatus = null;
    if (fs.existsSync(PIPELINE_STATUS_PATH)) {
      try {
        pipelineStatus = JSON.parse(fs.readFileSync(PIPELINE_STATUS_PATH, 'utf-8'));
      } catch {}
    }

    return NextResponse.json({
      total: approved.length,
      counts,
      history,
      updated_at: updatedAt,
      pipeline: pipelineStatus,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to compute live stats' },
      { status: 500 }
    );
  }
}
