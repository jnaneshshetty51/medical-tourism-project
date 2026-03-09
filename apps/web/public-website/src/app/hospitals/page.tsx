'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Building2, Star, MapPin, Phone, Mail, Award, Users, Search, X } from 'lucide-react';

export default function HospitalsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);

  // Mock data - replace with API call
  const hospitals = [
    {
      id: '1',
      name: 'Apollo Hospitals',
      location: 'Delhi, India',
      rating: 4.8,
      specialties: ['Cardiac Surgery', 'Oncology', 'Orthopedics'],
      description: 'One of India\'s leading healthcare providers with world-class facilities.',
      cases: 1250,
      established: 1983,
    },
    {
      id: '2',
      name: 'Fortis Healthcare',
      location: 'Mumbai, India',
      rating: 4.7,
      specialties: ['Cardiac Surgery', 'Neurology', 'Transplant'],
      description: 'Comprehensive healthcare services with advanced medical technology.',
      cases: 980,
      established: 1996,
    },
    {
      id: '3',
      name: 'Max Healthcare',
      location: 'Delhi, India',
      rating: 4.6,
      specialties: ['Oncology', 'IVF', 'Cosmetic Surgery'],
      description: 'Multi-specialty healthcare provider with international standards.',
      cases: 850,
      established: 2001,
    },
    {
      id: '4',
      name: 'Manipal Hospitals',
      location: 'Bangalore, India',
      rating: 4.5,
      specialties: ['Cardiac Surgery', 'Dental', 'Ayurveda'],
      description: 'Trusted healthcare provider with holistic treatment approaches.',
      cases: 720,
      established: 1991,
    },
  ];

  // Extract unique locations and specialties for filters
  const locations = useMemo(() => {
    const locs = new Set(hospitals.map(h => h.location.split(',')[1]?.trim() || h.location));
    return Array.from(locs).sort();
  }, []);

  const specialties = useMemo(() => {
    const specs = new Set(hospitals.flatMap(h => h.specialties));
    return Array.from(specs).sort();
  }, []);

  // Filter hospitals
  const filteredHospitals = useMemo(() => {
    return hospitals.filter(hospital => {
      // Search filter
      const matchesSearch = searchQuery === '' || 
        hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hospital.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hospital.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hospital.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

      // Location filter
      const matchesLocation = selectedLocation === 'all' || 
        hospital.location.includes(selectedLocation);

      // Specialty filter
      const matchesSpecialty = selectedSpecialty === 'all' ||
        hospital.specialties.includes(selectedSpecialty);

      // Rating filter
      const matchesRating = hospital.rating >= minRating;

      return matchesSearch && matchesLocation && matchesSpecialty && matchesRating;
    });
  }, [searchQuery, selectedLocation, selectedSpecialty, minRating]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              AstraVeda Global Care
            </Link>
            <div className="flex items-center space-x-6">
              <Link href="/" className="text-gray-700 hover:text-blue-600">
                Home
              </Link>
              <Link href="/hospitals" className="text-blue-600 font-semibold">
                Hospitals
              </Link>
              <Link href="/doctors" className="text-gray-700 hover:text-blue-600">
                Doctors
              </Link>
              <Link href="/treatments" className="text-gray-700 hover:text-blue-600">
                Treatments
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-blue-600">
                About
              </Link>
              <Link href="/contact" className="text-gray-700 hover:text-blue-600">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Partner Hospitals
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl">
            Connect with world-class hospitals and medical facilities across the globe.
            All our partners are internationally accredited and maintain the highest standards of care.
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search hospitals by name, location, or specialty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="grid md:grid-cols-3 gap-4">
            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Locations</option>
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>

            {/* Specialty Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialty
              </label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Specialties</option>
                {specialties.map(specialty => (
                  <option key={specialty} value={specialty}>{specialty}</option>
                ))}
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Rating: {minRating > 0 ? minRating.toFixed(1) : 'Any'}
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.1"
                value={minRating}
                onChange={(e) => setMinRating(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 text-sm text-gray-600">
            Showing {filteredHospitals.length} of {hospitals.length} hospitals
          </div>
        </div>
      </div>

      {/* Hospitals Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredHospitals.length === 0 ? (
          <div className="text-center py-16">
            <Building2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No hospitals found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedLocation('all');
                setSelectedSpecialty('all');
                setMinRating(0);
              }}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {filteredHospitals.map((hospital) => (
            <div
              key={hospital.id}
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <Building2 className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{hospital.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">{hospital.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 text-yellow-400 fill-current" />
                  <span className="font-semibold text-gray-900">{hospital.rating}</span>
                </div>
              </div>

              <p className="text-gray-600 mb-4">{hospital.description}</p>

              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Specialties:</h3>
                <div className="flex flex-wrap gap-2">
                  {hospital.specialties.map((specialty, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Cases Treated</p>
                    <p className="font-semibold text-gray-900">{hospital.cases.toLocaleString()}+</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Established</p>
                    <p className="font-semibold text-gray-900">{hospital.established}</p>
                  </div>
                </div>
              </div>

              <Link
                href={`/hospitals/${hospital.id}`}
                className="block w-full text-center bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                View Details
              </Link>
            </div>
          ))}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="bg-blue-600 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Looking for a Specific Hospital?
          </h2>
          <p className="text-xl text-blue-100 mb-6">
            Our team can help you find the perfect hospital for your treatment needs
          </p>
          <Link
            href="/contact"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition inline-block"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
