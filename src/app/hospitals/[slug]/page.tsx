import Link from 'next/link';
import { MapPin, Award, CheckCircle } from 'lucide-react';

export default async function HospitalDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const name = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    return (
        <div className="container section">
            <div style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem', color: 'var(--color-primary)' }}>{name}</h1>
                <div style={{ display: 'flex', gap: '2rem', color: 'var(--color-gray-500)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MapPin size={20} /> Bangalore, India
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Award size={20} /> JCI, NABH Accredited
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '4rem' }}>
                <div>
                    <div style={{
                        width: '100%',
                        height: '400px',
                        background: 'var(--color-gray-200)',
                        borderRadius: 'var(--radius)',
                        marginBottom: '2rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--color-gray-500)'
                    }}>
                        Hospital Image Placeholder
                    </div>

                    <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Overview</h2>
                    <p style={{ marginBottom: '2rem', lineHeight: '1.8', color: 'var(--color-gray-800)' }}>
                        {name} is one of India's leading healthcare providers, offering comprehensive medical care across multiple specialties.
                        With state-of-the-art infrastructure and a team of highly experienced doctors, the hospital is a preferred choice for international patients.
                    </p>

                    <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Key Specialties</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                        {['Cardiac Sciences', 'Oncology', 'Neurosciences', 'Orthopedics', 'Gastroenterology', 'Transplants'].map(s => (
                            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <CheckCircle size={16} color="var(--color-primary)" /> {s}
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
                        <h3 style={{ marginBottom: '1.5rem' }}>Enquire for Treatment</h3>
                        <p style={{ marginBottom: '1.5rem', color: 'var(--color-gray-500)' }}>
                            Get a direct quote and treatment plan from {name}.
                        </p>
                        <Link href="/get-treatment-plan" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
                            Request Quote
                        </Link>
                        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>
                            Response within 24 hours
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
