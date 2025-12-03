'use client';

import { useState } from 'react';
import { Filter, ChevronDown, Search } from 'lucide-react';

export function HospitalFilters() {
    const [activeFilters, setActiveFilters] = useState({
        city: 'All Cities',
        speciality: 'All Specialities',
        accreditation: 'Any Accreditation',
        sort: 'Recommended'
    });

    return (
        <section id="hospital-filters" className="relative z-40 -mt-8 mb-12 px-4">
            <div className="container mx-auto max-w-6xl">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 md:p-6">
                    <div className="flex flex-col lg:flex-row items-center gap-4">
                        {/* Label */}
                        <div className="flex items-center gap-2 text-gray-500 font-medium lg:border-r lg:border-gray-100 lg:pr-6 w-full lg:w-auto">
                            <Filter className="w-5 h-5 text-primary" />
                            <span>Filter hospitals:</span>
                        </div>

                        {/* Filters Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full flex-grow">
                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                                    value={activeFilters.city}
                                    onChange={(e) => setActiveFilters({ ...activeFilters, city: e.target.value })}
                                >
                                    <option>All Cities</option>
                                    <option>Bangalore</option>
                                    <option>Mangalore</option>
                                    <option>Udupi</option>
                                    <option>Mysuru</option>
                                    <option>Hubli-Dharwad</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>

                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                                    value={activeFilters.speciality}
                                    onChange={(e) => setActiveFilters({ ...activeFilters, speciality: e.target.value })}
                                >
                                    <option>All Specialities</option>
                                    <option>Cardiac Sciences</option>
                                    <option>Oncology</option>
                                    <option>Orthopaedics</option>
                                    <option>IVF & Fertility</option>
                                    <option>Neurology</option>
                                    <option>Ayurveda</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>

                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                                    value={activeFilters.accreditation}
                                    onChange={(e) => setActiveFilters({ ...activeFilters, accreditation: e.target.value })}
                                >
                                    <option>Any Accreditation</option>
                                    <option>JCI Accredited</option>
                                    <option>NABH Accredited</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>

                            <div className="relative group">
                                <select
                                    className="w-full appearance-none bg-gray-50 border border-gray-200 text-gray-700 py-3 px-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                                    value={activeFilters.sort}
                                    onChange={(e) => setActiveFilters({ ...activeFilters, sort: e.target.value })}
                                >
                                    <option>Recommended First</option>
                                    <option>Alphabetical (A-Z)</option>
                                    <option>By City</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
