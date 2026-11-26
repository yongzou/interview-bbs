import { NextRequest, NextResponse } from 'next/server';
import { searchExperiences, addExperience } from '@/lib/db';
import { SubmitQuestionInput } from '@/types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const company = searchParams.get('company') || undefined;
    const role = searchParams.get('role') || undefined;
    const category = searchParams.get('category') || undefined;
    const since = searchParams.get('since') || undefined;
    const until = searchParams.get('until') || undefined;
    const topic = searchParams.get('topic') || undefined;
    const submitter_id = searchParams.get('submitter_id') || undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : 20;

    const result = await searchExperiences({
      company,
      role,
      category,
      since,
      until,
      topic,
      submitter_id,
      limit,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: SubmitQuestionInput = await req.json();
    if (!body.company || !body.role || !body.title || !body.requirements || !body.requirements.length) {
      return NextResponse.json(
        { error: 'Missing required fields: company, role, title, requirements' },
        { status: 400 }
      );
    }
    const created = await addExperience(body);
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
