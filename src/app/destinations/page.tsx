import Link from 'next/link';
import { MapPin } from 'lucide-react';

const destinations = [
    { city: "Bangalore", strength: "IT Capital & Medical Hub", connect: "Direct intl. flights", slug: "bangalore" },
    { city: "Manipal / Udupi", strength: "University Medical Town", connect: "Near Mangalore Airport", slug: "udupi" },
    { city: "Mangalore", strength: "Coastal Healthcare Hub", connect: "International Airport", slug: "mangalore" },
    { city: "Mysuru", strength: "Heritage & Wellness", connect: "Connected to Bangalore", slug: "mysuru" },
    { city: "Hubli-Dharwad", strength: "North Karnataka Hub", connect: "Regional Airport", slug: "hubli" }
];

export default function DestinationsPage() {
    return (
        <div className="container section">
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Medical Destinations</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-gray-500)', marginBottom: '3rem', maxWidth: '800px' }}>
                Explore the top cities in Karnataka offering world-class medical infrastructure and seamless connectivity.
            </p>

            <div className="grid grid-cols-3">
                {destinations.map((item) => (
                    <div key={item.slug} style={{
                        border: '1px solid var(--color-gray-200)',
                        borderRadius: 'var(--radius)',
                        padding: '2rem',
                        transition: 'all 0.2s'
                    }}>
                        <div style={{ color: 'var(--color-primary)', marginBottom: '1.5rem' }}>
                            <MapPin size={40} />
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{item.city}</h3>
                        <p style={{ color: 'var(--color-gray-500)', marginBottom: '0.5rem' }}><strong>Medical Strength:</strong> {item.strength}</p>
                        <p style={{ color: 'var(--color-gray-500)', marginBottom: '1.5rem' }}><strong>Travel:</strong> {item.connect}</p>
                        <Link href={`/destinations/${item.slug}`} className="text-primary" style={{ fontWeight: 600 }}>
                            View City Details &rarr;
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
