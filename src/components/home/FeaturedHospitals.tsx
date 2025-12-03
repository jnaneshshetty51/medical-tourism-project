import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';

const hospitals = [
    {
        name: 'Manipal Hospital',
        city: 'Bangalore',
        accreditation: 'NABH, JCI',
        specialties: 'Multi-specialty, Oncology, Cardiac',
        line: 'Frequent choice for cardiac & oncology cases.',
        slug: 'manipal-bangalore',
        image: '/images/hospital_manipal.png'
    },
    {
        name: 'KMC Hospital',
        city: 'Mangalore',
        accreditation: 'NABH',
        specialties: 'Trauma, Orthopedics, Neurology',
        line: 'Advanced trauma care center.',
        slug: 'kmc-mangalore',
        image: '/images/hospital_manipal.png' // Reusing image due to generation limit
    },
    {
        name: 'Aster CMI',
        city: 'Bangalore',
        accreditation: 'NABH, JCI',
        specialties: 'Transplants, Robotics',
        line: 'Leading center for organ transplants.',
        slug: 'aster-cmi',
        image: '/images/hospital_manipal.png' // Reusing image due to generation limit
    }
];

export function FeaturedHospitals() {
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Partner Hospitals</h2>
                    <p className="text-lg text-gray-600">
                        We work with accredited institutions that meet global standards of care.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {hospitals.map((hospital) => (
                        <div key={hospital.slug} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-16 h-16 relative rounded-lg overflow-hidden border border-gray-100">
                                    <Image
                                        src={hospital.image}
                                        alt={hospital.name}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-sky-800">
                                    AstraVeda Global Care Partner
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">{hospital.name}</h3>
                            <p className="text-sm text-gray-500 mb-3">{hospital.city} • {hospital.accreditation}</p>
                            <p className="text-gray-600 text-sm mb-4">{hospital.line}</p>
                            <div className="flex flex-wrap gap-2 mb-6">
                                {hospital.specialties.split(', ').map((s, i) => (
                                    <span key={i} className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded-md border border-gray-200">
                                        {s}
                                    </span>
                                ))}
                            </div>
                            <Link href={`/hospitals/${hospital.slug}`} className="btn btn-outline w-full justify-center text-sm">
                                Explore Hospital
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
