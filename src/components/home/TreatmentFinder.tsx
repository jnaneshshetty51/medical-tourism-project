'use client';

import { Search, Heart, Activity, Baby, Sparkles, Smile, Leaf } from 'lucide-react';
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
    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto max-w-5xl bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="relative flex-grow">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by treatment, condition or hospital..."
                            className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:border-primary-light focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        />
                    </div>
                    <button className="btn btn-primary md:w-auto w-full">
                        Find Treatment
                    </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {specialties.map((spec) => (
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
