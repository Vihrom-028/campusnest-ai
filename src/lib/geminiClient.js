import { GoogleGenerativeAI } from '@google/generative-ai';
import { DEFAULT_COMPATIBILITY_REPORT } from './mockData';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey && apiKey !== 'your-gemini-api-key' ? new GoogleGenerativeAI(apiKey) : null;

// Cache map to store generated reports in memory during session
const reportCache = new Map();

/**
 * Generates a structured JSON RoomieFit AI compatibility report between two students.
 */
export async function generateCompatibilityReport(userAnswers, candidateProfile, candidateAnswers = {}) {
  const cacheKey = JSON.stringify({ userAnswers, candidateId: candidateProfile?.id });
  if (reportCache.has(cacheKey)) {
    return reportCache.get(cacheKey);
  }

  // Pre-calculated report check for instant demo display
  if (candidateProfile?.precalculated_reports?.[candidateProfile?.id]) {
    const preRep = candidateProfile.precalculated_reports[candidateProfile.id];
    reportCache.set(cacheKey, preRep);
    return preRep;
  }

  if (!genAI) {
    console.log('[Gemini Client] No API Key provided. Utilizing intelligent dynamic matching engine fallback.');
    const fallbackReport = computeFallbackMatching(userAnswers, candidateProfile, candidateAnswers);
    reportCache.set(cacheKey, fallbackReport);
    return fallbackReport;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `
You are the RoomieFit AI Compatibility Engine for CampusNest AI, a student housing platform for engineering students in India.
Analyze the following two student profiles & lifestyle answers, and evaluate their rooming compatibility.

Student A (User Answers):
${JSON.stringify(userAnswers, null, 2)}

Student B (Candidate Profile):
${JSON.stringify(candidateProfile, null, 2)}
Candidate Lifestyle Answers:
${JSON.stringify(candidateAnswers, null, 2)}

CRITICAL INSTRUCTION: You MUST return strictly valid JSON ONLY. No markdown formatting, no extra explanation text, no code blocks, no backticks.
JSON output schema required:
{
  "score": <number between 50 and 99>,
  "strengths": [<array of 3 specific, concrete reasons why they work together grounded in answers>],
  "possible_issues": [<array of 2-3 specific friction points grounded in answers>],
  "suggestions": [<array of 2-3 practical solutions corresponding to each issue>],
  "overall_recommendation": "<a 2-3 sentence personalized human-readable verdict explaining the match rating>"
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean potential markdown quotes in response
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedReport = JSON.parse(cleanedText);

    // Validate fields
    if (
      typeof parsedReport.score === 'number' &&
      Array.isArray(parsedReport.strengths) &&
      Array.isArray(parsedReport.possible_issues) &&
      Array.isArray(parsedReport.suggestions) &&
      typeof parsedReport.overall_recommendation === 'string'
    ) {
      reportCache.set(cacheKey, parsedReport);
      return parsedReport;
    } else {
      throw new Error('Invalid JSON structure from Gemini API response');
    }
  } catch (error) {
    console.warn('[Gemini Client] API call error or timeout. Falling back to dynamic rule engine:', error.message);
    const fallbackReport = computeFallbackMatching(userAnswers, candidateProfile, candidateAnswers);
    reportCache.set(cacheKey, fallbackReport);
    return fallbackReport;
  }
}

/**
 * Dynamic fallback matching algorithm based on weighted question similarities.
 */
function computeFallbackMatching(userAnswers, candidateProfile, candidateAnswers = {}) {
  let baseScore = 70;
  const strengths = [];
  const issues = [];
  const suggestions = [];

  const sleepUser = userAnswers?.sleep_schedule || '';
  const sleepCand = candidateAnswers?.sleep_schedule || candidateProfile?.lifestyle_preferences?.sleep_schedule || '';
  
  if (sleepUser && sleepCand && sleepUser.split(' ')[0] === sleepCand.split(' ')[0]) {
    baseScore += 10;
    strengths.push(`Aligned sleep schedules: Both follow ${sleepUser.split('(')[0].trim()} routines.`);
  } else if (sleepUser && sleepCand) {
    issues.push(`Slight sleep schedule offset: ${sleepUser.split('(')[0].trim()} vs ${sleepCand.split('(')[0].trim()}.`);
    suggestions.push(`Establish quiet hours after 11 PM and use warm desk lamps for late studying.`);
  }

  const cleanUser = userAnswers?.cleanliness || '';
  const cleanCand = candidateAnswers?.cleanliness || candidateProfile?.lifestyle_preferences?.cleanliness || '';
  if (cleanUser && cleanCand && cleanUser.includes('Neat') && cleanCand.includes('Neat')) {
    baseScore += 8;
    strengths.push('Shared commitment to high room hygiene & neat desk space.');
  }

  const foodUser = userAnswers?.food_preference || '';
  const foodCand = candidateAnswers?.food_preference || candidateProfile?.lifestyle_preferences?.food_preference || '';
  if (foodUser && foodCand && foodUser !== foodCand) {
    issues.push(`Dietary variance: One prefers ${foodUser} while the other is ${foodCand}.`);
    suggestions.push('Keep designated separate shelf spaces in the fridge and shared cupboard.');
  } else if (foodUser && foodCand) {
    baseScore += 6;
    strengths.push(`Matching dietary preferences (${foodUser}). Makes ordering shared mess/meals easy.`);
  }

  if (candidateProfile?.college) {
    strengths.push(`Enrolled at ${candidateProfile.college} (${candidateProfile.branch || 'Engineering'}), making commute & schedule coordination seamless.`);
  }

  const finalScore = Math.min(98, Math.max(62, baseScore));

  if (strengths.length === 0) {
    strengths.push(...DEFAULT_COMPATIBILITY_REPORT.strengths);
  }
  if (issues.length === 0) {
    issues.push('Minor difference in weekend study vs leisure preferences.');
    suggestions.push('Plan study sessions in the campus library during peak exam weeks.');
  }

  return {
    score: finalScore,
    strengths,
    possible_issues: issues,
    suggestions,
    overall_recommendation: `Solid ${finalScore}% RoomieFit Match! ${candidateProfile.name || 'Candidate'} and you demonstrate strong baseline alignment in core study habits and lifestyle values. Recommended to connect and discuss room logistics!`,
  };
}

/**
 * Calculates AI Recommendation scores for housing listings against student profile.
 */
export function calculateListingAiScores(listings, studentProfile) {
  if (!listings || !Array.isArray(listings)) return [];
  if (!studentProfile) return listings;

  return listings.map((listing) => {
    let matchScore = 70;
    
    // College match bonus
    if (studentProfile.college && listing.college_tags?.includes(studentProfile.college)) {
      matchScore += 15;
    }

    // Budget match bonus
    if (studentProfile.budget && listing.price <= studentProfile.budget) {
      matchScore += 10;
    } else if (studentProfile.budget && listing.price > studentProfile.budget + 2000) {
      matchScore -= 10;
    }

    // Distance bonus
    if (listing.distance_km <= 1.0) {
      matchScore += 5;
    }

    return {
      ...listing,
      ai_recommend_score: matchScore,
      is_ai_recommended: matchScore >= 85,
    };
  });
}
