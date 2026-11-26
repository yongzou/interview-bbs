import { NextRequest, NextResponse } from 'next/server';
import { getExperienceById } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const exp = await getExperienceById(params.id);
    if (!exp) {
      return NextResponse.json({ error: 'Interview experience not found' }, { status: 404 });
    }
    return NextResponse.json(exp);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
