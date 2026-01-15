'use client';

import { useState } from 'react';
import { Filter, ChevronDown } from 'lucide-react';

export function DestinationFilter() {
    const [activeFilters, setActiveFilters] = useState({
        treatment: 'All Treatments',
        vibe: 'Any Vibe',
        flight: 'Any Distance'
    });

    return (
        <section className="sticky top-20 z-40 -mt-8 mb-12 px-4 pointer-events-none">
            <div className="container mx-auto max-w-5xl pointer-events-auto">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 md:p-6 flex flex-col md:flex-row items-center gap-4 justify-between">
                    <div className="flex items-center gap-2 text-gray-500 font-medium md:border-r md:border-gray-100 md:pr-6 w-full md:w-auto">
                        <Filter className="w-5 h-5 text-primary" />
                        <span>Filter by:</span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto flex-grow">
                        <div className="relative group w-full">
                            <select
                                className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                                value={activeFilters.treatment}
                                onChange={(e) => setActiveFilters({ ...activeFilters, treatment: e.target.value })}
                            >
                                <option>All Treatments</option>
                                <option>Cardiac Surgery</option>
                                <option>Oncology (Cancer)</option>
                                <option>IVF & Fertility</option>
                                <option>Orthopaedics</option>
                                <option>Cosmetic & Dental</option>
                                <option>Ayurveda</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>

                        <div className="relative group w-full">
                            <select
                                className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                                value={activeFilters.vibe}
                                onChange={(e) => setActiveFilters({ ...activeFilters, vibe: e.target.value })}
                            >
                                <option>Any Vibe</option>
                                <option>Big City / Metro</option>
                                <option>Coastal & Quiet</option>
                                <option>Heritage & Calm</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>

                        <div className="relative group w-full">
                            <select
                                className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                                value={activeFilters.flight}
                                onChange={(e) => setActiveFilters({ ...activeFilters, flight: e.target.value })}
                            >
                                <option>Any Distance</option>
                                <option>Shortest from GCC</option>
                                <option>Direct from Europe</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
