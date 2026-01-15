import Link from 'next/link';
import Image from 'next/image';
import { MapPin, ArrowRight } from 'lucide-react';

const cities = [
    {
        name: "Bangalore",
        status: "Primary Hub",
        statusColor: "bg-primary/20 text-primary-dark",
        desc: [
            "Superspeciality tertiary care hospitals",
            "Cardiac, oncology, IVF, neurosurgery",
            "Large airport with global connections"
        ],
        tags: ["Cardiac", "Oncology", "IVF", "Neuro"],
        slug: "bangalore",
        image: "/images/destinations/city_bangalore.png"
    },
    {
        name: "Udupi",
        status: "Emerging Hub",
        statusColor: "bg-primary/20 text-blue-800",
        desc: [
            "Multi-speciality hospitals in a calm coastal setting",
            "Good for recovery and Ayurveda add-ons",
            "Accessible from Mangalore airport"
        ],
        tags: ["Dental", "Ayurveda", "General Surgery"],
        slug: "udupi",
        image: "/images/destinations/city_udupi.png"
    },
    {
        name: "Mangalore",
        status: "Coastal Hub",
        statusColor: "bg-secondary/20 text-primary-dark",
        desc: [
            "Major educational & healthcare centre",
            "Direct flights to Gulf countries",
            "Excellent dental and orthopaedic care"
        ],
        tags: ["Dental", "Ortho", "Cardiology"],
        slug: "mangalore",
        image: "/images/destinations/city_mangalore.png"
    },
    {
        name: "Mysuru",
        status: "Heritage Hub",
        statusColor: "bg-secondary/20 text-primary-dark",
        desc: [
            "Cleanest city with rich heritage",
            "Calm environment for long-term recovery",
            "Connected by expressway to Bangalore"
        ],
        tags: ["Wellness", "Ortho", "Geriatric"],
        slug: "mysuru",
        image: "/images/destinations/city_mysuru.png"
    },
    {
        name: "Hubli-Dharwad",
        status: "Regional Hub",
        statusColor: "bg-secondary/20 text-primary-dark",
        desc: [
            "Key medical centre for North Karnataka",
            "Growing superspeciality infrastructure",
            "Cost-effective treatment options"
        ],
        tags: ["General Medicine", "Ortho"],
        slug: "hubli",
        image: "/images/destinations/city_hubli.png"
    }
];

export function FeaturedCities() {
    return (
        <section id="featured-cities" className="py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Featured Healthcare Destinations</h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Explore India's top medical hubs, each offering unique advantages for your treatment and recovery journey.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {cities.map((city) => (
                        <div key={city.slug} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all group flex flex-col">
                            <div className="relative h-56 w-full bg-gray-100">
                                <Image
                                    src={city.image}
                                    alt={city.name}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute top-4 right-4">
                                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide ${city.statusColor} shadow-sm`}>
                                        {city.status}
                                    </span>
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-12">
                                    <div className="flex items-center gap-2 text-white">
                                        <h3 className="text-2xl font-bold">{city.name}</h3>
                                        <span className="text-xl">🇮🇳</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 flex-grow flex flex-col">
                                <ul className="space-y-3 mb-6 flex-grow">
                                    {city.desc.map((item, idx) => (
                                        <li key={idx} className="flex items-start text-sm text-gray-600">
                                            <span className="w-1.5 h-1.5 bg-primary-light rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {city.tags.map(tag => (
                                        <span key={tag} className="text-xs px-2 py-1 bg-gray-50 text-gray-500 rounded-md border border-gray-100">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <div className="pt-4 border-t border-gray-50">
                                    <Link href={`/destinations/${city.slug}`} className="flex items-center justify-between text-primary-dark font-bold text-sm group/link hover:text-primary-dark transition-colors">
                                        View city details
                                        <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
