import { NextRequest, NextResponse } from 'next/server';
import { redactReportPII, submitCitizenFeedback } from '@/lib/db';
import { checkRateLimit, getClientIdentifier, sanitizeText } from '@/lib/security';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const clientIp = getClientIdentifier(request);
  const limit = checkRateLimit(`feedback:${clientIp}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many feedback submissions. Please wait.' },
      { status: 429 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const rating = Number(body.rating);
    const comment = sanitizeText(body.comment, 600);

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5.' },
        { status: 400 }
      );
    }

    const updated = await submitCitizenFeedback(id, rating, comment || 'Citizen confirmed review.');
    if (!updated) {
      return NextResponse.json(
        { success: false, error: `Report "${id}" not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you for submitting citizen feedback.',
      data: redactReportPII(updated)
    });
  } catch (error) {
    console.error('API Feedback error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit feedback' },
      { status: 500 }
    );
  }
}
