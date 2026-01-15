import { NextResponse } from 'next/server';

// In production, this would fetch from a SearchLog table
// For now, returning static popular searches
const POPULAR_SEARCHES = [
  'Knee Replacement',
  'Cardiac Bypass Surgery',
  'IVF Treatment',
  'Dental Implants',
  'Cancer Treatment',
  'Hip Replacement',
  'Cosmetic Surgery',
  'Spine Surgery',
  'Eye Surgery',
  'Bariatric Surgery',
];

export async function GET() {
  try {
    // In production, query from database:
    // SELECT query, COUNT(*) as count FROM SearchLog
    // WHERE createdAt > DATE_SUB(NOW(), INTERVAL 30 DAY)
    // GROUP BY query
    // ORDER BY count DESC
    // LIMIT 10

    return NextResponse.json({
      success: true,
      searches: POPULAR_SEARCHES,
    });
  } catch (error) {
    console.error('Error fetching popular searches:', error);
    return NextResponse.json({
      searches: POPULAR_SEARCHES,
    });
  }
}

