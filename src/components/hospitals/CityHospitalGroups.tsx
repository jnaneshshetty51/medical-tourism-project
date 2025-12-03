import Link from 'next/link';
import { ArrowRight, Award } from 'lucide-react';

const cityGroups = [
    {
        city: "Bangalore",
        tagline: "Superspeciality Hub",
        hospitals: [
            { name: "Global Heart & Cancer Institute", badges: ["NABH", "JCI"], slug: "global-heart" },
            { name: "Manipal Hospital", badges: ["NABH", "Partner"], slug: "manipal-bangalore" },
            { name: "Aster CMI", badges: ["JCI"], slug: "aster-cmi" }
        ]
    },
    {
        city: "Mangalore",
        tagline: "Coastal Healthcare Centre",
        hospitals: [
            { name: "KMC Hospital", badges: ["NABH"], slug: "kmc-mangalore" },
            { name: "AJ Hospital", badges: ["NABH"], slug: "aj-mangalore" }
        ]
    }
];

export function CityHospitalGroups() {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto space-y-16">
                    {cityGroups.map((group) => (
                        <div key={group.city} id={`city-${group.city.toLowerCase()}`}>
                            <div className="flex items-baseline gap-3 mb-6 border-b border-gray-100 pb-4">
                                <h2 className="text-2xl font-bold text-gray-900">{group.city}</h2>
                                <span className="text-primary font-medium text-sm bg-primary/10 px-2 py-1 rounded">
                                    {group.tagline}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {group.hospitals.map((hospital) => (
                                    <div key={hospital.slug} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-sky-200 hover:shadow-sm transition-all group bg-gray-50 hover:bg-white">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">{hospital.name}</h3>
                                            <div className="flex gap-2">
                                                {hospital.badges.map(badge => (
                                                    <span key={badge} className="text-[10px] font-medium text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                                                        {badge}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <Link href={`/hospitals/${hospital.slug}`} className="p-2 rounded-full bg-white border border-gray-200 text-gray-400 group-hover:text-primary group-hover:border-sky-200 transition-colors">
                                            <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
