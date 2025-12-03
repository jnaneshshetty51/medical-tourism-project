import Link from 'next/link';
import { Building } from 'lucide-react';

const cityHospitals = [
    {
        city: "Bangalore",
        hospitals: [
            { name: "Global Heart & Cancer Institute", tags: ["Cardiac", "Oncology", "NABH"] },
            { name: "Aster CMI Hospital", tags: ["Multi-speciality", "JCI"] },
            { name: "Manipal Hospital", tags: ["Transplants", "Neuro"] }
        ]
    },
    {
        city: "Mangalore",
        hospitals: [
            { name: "KMC Hospital", tags: ["Multi-speciality", "NABH"] },
            { name: "AJ Hospital", tags: ["Cardiac", "Ortho"] }
        ]
    },
    {
        city: "Udupi",
        hospitals: [
            { name: "Kasturba Hospital", tags: ["University Hospital", "NABH"] },
            { name: "Adarsha Hospital", tags: ["General", "Ortho"] }
        ]
    }
];

export function HospitalsByCity() {
    return (
        <section className="py-16 bg-white border-b border-gray-100">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-8">Where you might be treated in each city</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {cityHospitals.map((item) => (
                        <div key={item.city}>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Building className="w-5 h-5 text-gray-400" />
                                {item.city}
                            </h3>
                            <div className="space-y-3">
                                {item.hospitals.map((hospital) => (
                                    <Link
                                        key={hospital.name}
                                        href={`/hospitals/${hospital.name.toLowerCase().replace(/\s+/g, '-')}`}
                                        className="block p-4 rounded-xl bg-gray-50 hover:bg-primary/10 border border-gray-100 hover:border-primary/20 transition-all group"
                                    >
                                        <div className="font-medium text-gray-900 group-hover:text-primary-dark mb-2">
                                            {hospital.name}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {hospital.tags.map(tag => (
                                                <span key={tag} className="text-xs px-2 py-0.5 bg-white text-gray-500 rounded border border-gray-200">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
