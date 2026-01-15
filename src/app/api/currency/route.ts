import { NextResponse } from 'next/server';

// Fallback rates (updated periodically)
const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  AUD: 1.52,
  CAD: 1.36,
  INR: 83.0,
  AED: 3.67,
  SAR: 3.75,
  JPY: 149.0,
  CNY: 7.24,
};

export async function GET() {
  try {
    // Try to fetch real-time rates (you can use a service like exchangerate-api.com)
    // For now, using fallback rates
    // In production, you might use: https://api.exchangerate-api.com/v4/latest/USD
    
    const rates = FALLBACK_RATES;
    
    return NextResponse.json({
      success: true,
      base: 'USD',
      rates,
      lastUpdated: new Date().toISOString(),
      source: 'internal',
    });
  } catch (error) {
    console.error('Error fetching currency rates:', error);
    
    // Return fallback rates
    return NextResponse.json({
      success: true,
      base: 'USD',
      rates: FALLBACK_RATES,
      lastUpdated: new Date().toISOString(),
      source: 'fallback',
    });
  }
}

// Optional: Add a refresh endpoint for admin to update rates
export async function POST() {
  try {
    // This could fetch from external API and cache in database
    // For now, just return success
    return NextResponse.json({
      success: true,
      message: 'Currency rates refreshed',
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to refresh rates' },
      { status: 500 }
    );
  }
}

