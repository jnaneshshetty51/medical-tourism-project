'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, Thermometer, Hotel, Plane } from 'lucide-react';
import Link from 'next/link';

const cities = [
    {
        name: "Bangalore",
        summary: "India's Silicon Valley and a global healthcare destination known for complex surgeries.",
        specialities: ["Cardiac Surgery", "Oncology", "Neurosurgery", "Organ Transplants"],
        procedures: ["Robotic Surgery", "Bone Marrow Transplant", "Deep Brain Stimulation"],
        climate: "Moderate year-round (20-28°C)",
        hotels: "$40 - $200 per night",
        airport: "40km from city center",
        slug: "bangalore"
    },
    {
        name: "Udupi",
        summary: "A serene coastal university town offering high-quality medical care integrated with wellness.",
        specialities: ["Orthopaedics", "Dental Care", "Ayurveda", "General Surgery"],
        procedures: ["Joint Replacement", "Dental Implants", "Panchakarma", "Rehab"],
        climate: "Warm & Humid (25-32°C)",
        hotels: "$30 - $100 per night",
        airport: "60km (Mangalore Intl)",
        slug: "udupi"
    },
    {
        name: "Mysuru",
        summary: "The heritage city offering a cleaner, calmer alternative to metros with excellent infrastructure.",
        specialities: ["Orthopaedics", "Wellness", "Geriatric Care", "General Medicine"],
        procedures: ["Knee Replacement", "Spine Surgery", "Health Checkups"],
        climate: "Pleasant (18-30°C)",
        hotels: "$35 - $150 per night",
        airport: "15km (Domestic only)",
        slug: "mysuru"
    }
];

export function CitySpotlight() {
    const [currentIndex, setCurrentIndex] = useState(0);

    const nextCity = () => {
        setCurrentIndex((prev) => (prev + 1) % cities.length);
    };

    const prevCity = () => {
        setCurrentIndex((prev) => (prev - 1 + cities.length) % cities.length);
    };

    const city = cities[currentIndex];

    return (
        <section className="py-20 bg-white overflow-hidden">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-end mb-10">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Deep dive into each city</h2>
                        <p className="text-gray-500">Explore what makes each destination unique for your treatment journey.</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={prevCity} className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <button onClick={nextCity} className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
                            <ChevronRight className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>

                <div className="bg-primary-dark rounded-3xl p-8 md:p-12 text-white relative overflow-hidden transition-all duration-500">
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary-dark rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 opacity-50 pointer-events-none"></div>

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="inline-block px-3 py-1 rounded-full bg-primary-dark text-sky-200 text-xs font-bold uppercase tracking-wider mb-4">
                                Featured Destination
                            </div>
                            <h3 className="text-4xl font-bold mb-4">{city.name}</h3>
                            <p className="text-white/90 text-lg mb-8 leading-relaxed border-l-4 border-primary-light pl-4">
                                {city.summary}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                                <div>
                                    <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                                        Medical Strengths
                                    </h4>
                                    <ul className="space-y-2">
                                        {city.specialities.map(spec => (
                                            <li key={spec} className="text-sky-200 text-sm flex items-center">
                                                <span className="w-1 h-1 bg-sky-400 rounded-full mr-2"></span>
                                                {spec}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white mb-3">Key Procedures</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {city.procedures.map(proc => (
                                            <span key={proc} className="text-xs px-2 py-1 bg-primary-dark/50 rounded border border-primary-dark text-white/90">
                                                {proc}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <Link href={`/destinations/${city.slug}`} className="inline-flex items-center bg-white text-primary-dark px-6 py-3 rounded-xl font-semibold hover:bg-primary/10 transition-colors">
                                View full guide for {city.name} <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                        </div>

                        <div className="bg-primary-dark/30 rounded-2xl p-8 border border-primary-dark/50 backdrop-blur-sm">
                            <h4 className="font-semibold text-white mb-6 border-b border-primary-dark pb-4">Stay & Experience</h4>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-dark rounded-xl">
                                        <Thermometer className="w-6 h-6 text-sky-400" />
                                    </div>
                                    <div>
                                        <span className="block text-xs text-sky-400 font-bold uppercase tracking-wider mb-1">Climate</span>
                                        <span className="text-white font-medium">{city.climate}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-dark rounded-xl">
                                        <Hotel className="w-6 h-6 text-sky-400" />
                                    </div>
                                    <div>
                                        <span className="block text-xs text-sky-400 font-bold uppercase tracking-wider mb-1">Hotel Range</span>
                                        <span className="text-white font-medium">{city.hotels}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-primary-dark rounded-xl">
                                        <Plane className="w-6 h-6 text-sky-400" />
                                    </div>
                                    <div>
                                        <span className="block text-xs text-sky-400 font-bold uppercase tracking-wider mb-1">Distance from Airport</span>
                                        <span className="text-white font-medium">{city.airport}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
