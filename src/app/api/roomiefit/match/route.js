import { NextResponse } from 'next/server';
import { generateCompatibilityReport } from '@/lib/geminiClient';

export async function POST(request) {
  try {
    const body = await request.json();
    const { userAnswers, candidateProfile, candidateAnswers } = body;

    if (!candidateProfile) {
      return NextResponse.json(
        { error: 'Candidate profile is required' },
        { status: 400 }
      );
    }

    const report = await generateCompatibilityReport(
      userAnswers || {},
      candidateProfile,
      candidateAnswers || {}
    );

    return NextResponse.json({ report });
  } catch (error) {
    console.error('API Error in /api/roomiefit/match:', error);
    return NextResponse.json(
      { error: 'Failed to generate AI compatibility report' },
      { status: 500 }
    );
  }
}
