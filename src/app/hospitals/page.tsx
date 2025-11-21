import Link from 'next/link';
import { Building2, MapPin, Award } from 'lucide-react';

const hospitals = [
    {
        name: "Manipal Hospital",
        city: "Bangalore",
        specialties: "Multi-specialty, Oncology, Cardiac",
        accreditation: "JCI, NABH",
        slug: "manipal-bangalore"
    },
    {
        name: "Apollo Hospital",
        city: "Bangalore",
        specialties: "Cardiac, Neuro, Ortho",
        accreditation: "JCI, NABH",
        slug: "apollo-bangalore"
    },
    {
        name: "KMC Hospital",
        city: "Mangalore",
        specialties: "Trauma, Critical Care, Cardio",
        accreditation: "NABH",
        slug: "kmc-mangalore"
    },
    {
        name: "Narayana Health",
        city: "Mysuru",
        specialties: "Cardiac, Oncology",
        accreditation: "NABH",
        slug: "narayana-mysuru"
    }
];

export default function HospitalsPage() {
    return (
        <div className="container section">
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Partner Hospitals</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-gray-500)', marginBottom: '3rem', maxWidth: '800px' }}>
                We partner only with accredited hospitals that meet international standards of care and safety.
            </p>

            <div className="grid grid-cols-2">
                {hospitals.map((item) => (
                    <div key={item.slug} style={{
                        display: 'flex',
                        gap: '1.5rem',
                        border: '1px solid var(--color-gray-200)',
                        borderRadius: 'var(--radius)',
                        padding: '1.5rem',
                        transition: 'all 0.2s'
                    }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            background: 'var(--color-gray-100)',
                            borderRadius: 'var(--radius)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--color-gray-500)'
                        }}>
                            <Building2 size={40} />
                        </div>

                        <div style={{ flex: 1 }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{item.name}</h3>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-500)', marginBottom: '0.5rem' }}>
                                <MapPin size={16} />
                                <span>{item.city}</span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-500)', marginBottom: '1rem' }}>
                                <Award size={16} />
                                <span>{item.accreditation}</span>
                            </div>

                            <p style={{ fontSize: '0.95rem', color: 'var(--color-gray-800)', marginBottom: '1.5rem' }}>
                                {item.specialties}
                            </p>

                            <Link href={`/hospitals/${item.slug}`} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                View Profile
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
