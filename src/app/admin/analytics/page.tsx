'use client';

import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard';

export default function AnalyticsPage() {
    return (
        <div style={{ 
            padding: '1.5rem 1.25rem',
            maxWidth: '1400px',
            margin: '0 auto',
            width: '100%'
        }}>
            <div style={{ marginBottom: '1.5rem' }}>
                <h1 style={{
                    fontSize: '2rem',
                    fontWeight: '700',
                    color: 'var(--premium-text-primary)',
                    marginBottom: '0.5rem',
                    lineHeight: '1.2',
                    letterSpacing: '-0.02em'
                }}>Analytics Dashboard</h1>
                <p style={{
                    color: 'var(--premium-text-secondary)',
                    fontSize: '0.9375rem',
                    lineHeight: '1.6'
                }}>Overview of platform performance and key metrics.</p>
            </div>

            <AnalyticsDashboard />
        </div>
    );
}
