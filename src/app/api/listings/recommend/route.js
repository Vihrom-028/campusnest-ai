import { NextResponse } from 'next/server';
import { calculateListingAiScores } from '@/lib/geminiClient';

export async function POST(request) {
  try {
    const body = await request.json();
    const { listings, studentProfile } = body;

    const scoredListings = calculateListingAiScores(listings || [], studentProfile || {});

    return NextResponse.json({ listings: scoredListings });
  } catch (error) {
    console.error('API Error in /api/listings/recommend:', error);
    return NextResponse.json(
      { error: 'Failed to score listings' },
      { status: 500 }
    );
  }
}
