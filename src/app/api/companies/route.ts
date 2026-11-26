import { NextResponse } from 'next/server';
import { getCompanyStats } from '@/lib/db';

export async function GET() {
  try {
    const stats = await getCompanyStats();
    return NextResponse.json({ companies: stats });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
