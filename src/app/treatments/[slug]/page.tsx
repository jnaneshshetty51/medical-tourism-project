import Link from 'next/link';

export default async function TreatmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    // In a real app, fetch data based on slug
    const title = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    return (
        <div className="container section">
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '4rem' }}>
                <div>
                    <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>{title}</h1>
                    <p style={{ fontSize: '1.25rem', lineHeight: '1.8', color: 'var(--color-gray-800)', marginBottom: '2rem' }}>
                        India is a global hub for {title}, offering world-class expertise at a fraction of international costs.
                        Our network hospitals are equipped with the latest technology and staffed by internationally trained specialists.
                    </p>

                    <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Why Choose India?</h2>
                    <ul style={{ marginBottom: '2rem', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                        <li>Cost savings of 60-80% compared to US/UK</li>
                        <li>JCI and NABH accredited hospitals</li>
                        <li>Experienced doctors with international exposure</li>
                        <li>No waiting period for surgeries</li>
                    </ul>

                    <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Common Procedures</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                        {['Procedure A', 'Procedure B', 'Procedure C', 'Procedure D'].map(p => (
                            <div key={p} style={{ padding: '1rem', background: 'var(--color-gray-50)', borderRadius: 'var(--radius)' }}>
                                {p}
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <div style={{
                        background: 'white',
                        border: '1px solid var(--color-gray-200)',
                        borderRadius: 'var(--radius)',
                        padding: '2rem',
                        position: 'sticky',
                        top: '100px'
                    }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Treatment Overview</h3>

                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>Starting Cost</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-primary)' }}>$3,500</div>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>Hospital Stay</div>
                            <div style={{ fontWeight: '600' }}>3-5 Days</div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>Total Stay in India</div>
                            <div style={{ fontWeight: '600' }}>10-14 Days</div>
                        </div>

                        <Link href="/get-treatment-plan" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
                            Get Free Quote
                        </Link>

                        <Link href="/hospitals" className="btn" style={{ width: '100%', border: '1px solid var(--color-gray-300)' }}>
                            View Hospitals
                        </Link>

                        <p style={{ fontSize: '0.85rem', color: 'var(--color-gray-500)', marginTop: '1rem', textAlign: 'center' }}>
                            No charges for initial assessment.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
