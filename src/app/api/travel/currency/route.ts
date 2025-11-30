import { NextResponse } from 'next/server';

// API endpoint for currency exchange rates
// This provides a server-side proxy for currency exchange API
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        if (!from || !to) {
            return NextResponse.json(
                { error: 'from and to currency codes are required' },
                { status: 400 }
            );
        }

        if (from === to) {
            return NextResponse.json({ rate: 1, from, to });
        }

        // Use exchangerate.host API (free tier)
        // Alternative: exchangerate-api.com, fixer.io, etc.
        try {
            const response = await fetch(
                `https://api.exchangerate.host/latest?base=${from}&symbols=${to}`,
                {
                    next: { revalidate: 3600 }, // Cache for 1 hour
                }
            );

            if (!response.ok) {
                throw new Error('Exchange rate API failed');
            }

            const data = await response.json();
            const rate = data.rates?.[to];

            if (!rate) {
                return NextResponse.json(
                    { error: 'Exchange rate not found' },
                    { status: 404 }
                );
            }

            return NextResponse.json({
                rate,
                from,
                to,
                timestamp: data.date,
            });
        } catch (apiError) {
            console.error('Error fetching exchange rate:', apiError);
            // Fallback: return a mock rate or error
            return NextResponse.json(
                { error: 'Unable to fetch exchange rate. Please try again later.' },
                { status: 503 }
            );
        }
    } catch (error) {
        console.error('Error in currency exchange API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

