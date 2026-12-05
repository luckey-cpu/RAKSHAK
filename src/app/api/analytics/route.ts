import { NextRequest, NextResponse } from 'next/server';
import { getAnalyticsSummary } from '@/lib/rakshak2-store';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || undefined;
  const timeframeParam = searchParams.get('timeframe');
  const timeframe =
    timeframeParam === 'daily' || timeframeParam === 'monthly' ? timeframeParam : 'weekly';

  try {
    const summary = await getAnalyticsSummary({ category, timeframe });
    return NextResponse.json({ success: true, data: summary });
  } catch (error) {
    console.error('API Analytics GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to compute analytics' }, { status: 500 });
  }
}
