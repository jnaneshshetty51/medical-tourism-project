'use client';

import { Heart, Activity, Baby, Sparkles, Smile, Leaf } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

const specialties = [
    { name: 'Cardiac Surgery', icon: Heart, slug: 'cardiac-surgery' },
    { name: 'Oncology (Cancer)', icon: Activity, slug: 'oncology' },
    { name: 'IVF & Fertility', icon: Baby, slug: 'ivf-fertility' },
    { name: 'Cosmetic Surgery', icon: Sparkles, slug: 'cosmetic-surgery' },
    { name: 'Dental Care', icon: Smile, slug: 'dental-care' },
    { name: 'Ayurveda', icon: Leaf, slug: 'ayurveda' },
];

export function TreatmentFinder() {
    const [query, setQuery] = useState('');
    const matches = specialties.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));

    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto max-w-5xl bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <div className="mb-8">
                    <label htmlFor="home-specialty" className="block mb-2 font-semibold">Find a specialty</label>
                    <input id="home-specialty" type="search" value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search specialties"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300" />
                    <p role="status" className="mt-2 text-sm text-gray-600">
                        {query.trim() && (matches.length ? `Matches: ${matches.length}` : 'No matching specialties.')}
                    </p>
                    <Link href="/treatments" className="text-primary underline">Browse all treatments</Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {matches.map((spec) => (
                        <Link
                            key={spec.slug}
                            href={`/treatments/${spec.slug}`}
                            className="flex flex-col items-center justify-center p-4 rounded-xl bg-gray-50 hover:bg-primary/10 hover:text-primary-dark transition-all group border border-transparent hover:border-primary/20"
                        >
                            <spec.icon className="w-8 h-8 mb-3 text-gray-400 group-hover:text-primary transition-colors" />
                            <span className="text-sm font-medium text-center leading-tight">{spec.name}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
