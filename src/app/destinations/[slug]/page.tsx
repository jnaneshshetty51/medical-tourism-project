import Link from 'next/link';

export default async function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const city = slug.charAt(0).toUpperCase() + slug.slice(1);

    return (
        <div className="container section">
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '4rem' }}>
                <div>
                    <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Medical Treatment in {city}</h1>
                    <p style={{ fontSize: '1.25rem', lineHeight: '1.8', color: 'var(--color-gray-800)', marginBottom: '2rem' }}>
                        {city} is a premier destination for medical tourism, combining advanced healthcare facilities with a comfortable environment for recovery.
                    </p>

                    <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Why Choose {city}?</h2>
                    <p style={{ marginBottom: '1.5rem', lineHeight: '1.8', color: 'var(--color-gray-500)' }}>
                        Known for its excellent climate and hospitality, {city} hosts some of the region's best multi-specialty hospitals.
                        The city offers a perfect blend of modern medical care and peaceful recovery options.
                    </p>

                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Key Hospitals</h3>
                    <ul style={{ marginBottom: '2rem', paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                        <li>Manipal Hospital</li>
                        <li>Apollo Hospital</li>
                        <li>Narayana Health</li>
                    </ul>

                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Travel & Connectivity</h3>
                    <p style={{ marginBottom: '1.5rem', lineHeight: '1.8', color: 'var(--color-gray-500)' }}>
                        Well connected by air, rail, and road. International patients can easily travel via major airports.
                    </p>
                </div>

                <div>
                    <div style={{
                        background: 'var(--color-gray-50)',
                        borderRadius: 'var(--radius)',
                        padding: '2rem',
                        position: 'sticky',
                        top: '100px'
                    }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Plan Your Trip</h3>
                        <p style={{ marginBottom: '1.5rem', color: 'var(--color-gray-500)' }}>
                            Get a complete medical travel plan including hospital selection, visa assistance, and accommodation.
                        </p>
                        <Link href={`/get-treatment-plan?city=${slug}`} className="btn btn-primary" style={{ width: '100%' }}>
                            Get Treatment Plan in {city}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
