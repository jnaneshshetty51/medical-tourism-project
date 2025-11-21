import Link from 'next/link';
import { Heart, Activity, Shield, Calendar, Globe, Smile } from 'lucide-react';

const treatments = [
    {
        title: "Cardiac Surgery",
        slug: "cardiac-surgery",
        desc: "Bypass, Valve Replacement, Pediatric Cardiac Care",
        icon: <Heart size={40} />
    },
    {
        title: "Oncology (Cancer)",
        slug: "oncology",
        desc: "Chemotherapy, Radiation, Surgical Oncology, Immunotherapy",
        icon: <Activity size={40} />
    },
    {
        title: "IVF & Fertility",
        slug: "ivf-fertility",
        desc: "High success rates, affordable cycles, donor programs",
        icon: <Smile size={40} />
    },
    {
        title: "Cosmetic Surgery",
        slug: "cosmetic-surgery",
        desc: "Liposuction, Rhinoplasty, Tummy Tuck, Hair Transplant",
        icon: <Shield size={40} />
    },
    {
        title: "Dental Care",
        slug: "dental-care",
        desc: "Implants, Veneers, Full Mouth Rehabilitation",
        icon: <Smile size={40} />
    },
    {
        title: "Ayurveda & Wellness",
        slug: "ayurveda",
        desc: "Detox, Rejuvenation, Chronic Disease Management",
        icon: <Globe size={40} />
    }
];

export default function TreatmentsPage() {
    return (
        <div className="container section">
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Medical Treatments</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-gray-500)', marginBottom: '3rem', maxWidth: '800px' }}>
                We connect you with India's top specialists for a wide range of complex medical procedures.
            </p>

            <div className="grid grid-cols-3">
                {treatments.map((item) => (
                    <div key={item.slug} style={{
                        border: '1px solid var(--color-gray-200)',
                        borderRadius: 'var(--radius)',
                        padding: '2rem',
                        transition: 'all 0.2s'
                    }}>
                        <div style={{ color: 'var(--color-primary)', marginBottom: '1.5rem' }}>
                            {item.icon}
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{item.title}</h3>
                        <p style={{ color: 'var(--color-gray-500)', marginBottom: '1.5rem', lineHeight: '1.6' }}>{item.desc}</p>
                        <Link href={`/treatments/${item.slug}`} className="text-primary" style={{ fontWeight: 600 }}>
                            View Details &rarr;
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
