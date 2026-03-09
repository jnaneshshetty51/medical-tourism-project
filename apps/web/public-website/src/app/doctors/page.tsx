'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Stethoscope, Star, MapPin, Award, Search, X, Clock, Building2 } from 'lucide-react';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualifications?: string;
  experience?: number;
  photoUrl?: string;
  bio?: string;
  averageRating: number;
  isAvailable: boolean;
  hospital?: {
    id: string;
    name: string;
    slug: string;
    location: string;
  };
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');

  // Fetch doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (selectedSpecialization !== 'all') params.append('specialization', selectedSpecialization);
        if (selectedLocation !== 'all') params.append('location', selectedLocation);
        if (minRating > 0) params.append('minRating', minRating.toString());

        const response = await fetch(`/api/public/doctors?${params.toString()}`);
        if (!response.ok) throw new Error('Failed to load doctors');
        const data = await response.json();
        setDoctors(data.doctors || []);
      } catch (err) {
        console.error(err);
        setError('Unable to load doctors. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [searchQuery, selectedSpecialization, selectedLocation, minRating]);

  // Extract unique specializations and locations for filters
  const specializations = useMemo(() => {
    const specs = new Set(doctors.map(d => d.specialization));
    return Array.from(specs).sort();
  }, [doctors]);

  const locations = useMemo(() => {
    const locs = new Set(doctors.map(d => d.hospital?.location).filter(Boolean));
    return Array.from(locs).sort();
  }, [doctors]);

  // Filter doctors by availability
  const filteredDoctors = useMemo(() => {
    if (availabilityFilter === 'all') return doctors;
    return doctors.filter(d => 
      availabilityFilter === 'available' ? d.isAvailable : !d.isAvailable
    );
  }, [doctors, availabilityFilter]);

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
              <Link href="/hospitals" className="text-gray-700 hover:text-blue-600">
                Hospitals
              </Link>
              <Link href="/doctors" className="text-blue-600 font-semibold">
                Doctors
              </Link>
              <Link href="/treatments" className="text-gray-700 hover:text-blue-600">
                Treatments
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
            Find Your Doctor
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl">
            Connect with experienced medical professionals from our partner hospitals.
            All doctors are verified and internationally accredited.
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
                placeholder="Search doctors by name, specialization, or qualifications..."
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
          <div className="grid md:grid-cols-4 gap-4">
            {/* Specialization Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialization
              </label>
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Specializations</option>
                {specializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>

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

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Rating: {minRating > 0 ? minRating.toFixed(1) : 'Any'}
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

            {/* Availability Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Availability
              </label>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All</option>
                <option value="available">Available Now</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 text-sm text-gray-600">
            Showing {filteredDoctors.length} {filteredDoctors.length === 1 ? 'doctor' : 'doctors'}
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading doctors...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <Stethoscope className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Doctors</h3>
            <p className="text-gray-600">{error}</p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-16">
            <Stethoscope className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No doctors found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedSpecialization('all');
                setSelectedLocation('all');
                setMinRating(0);
                setAvailabilityFilter('all');
              }}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
              >
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="relative w-20 h-20 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-white shadow-md">
                      {doctor.photoUrl ? (
                        <Image
                          src={doctor.photoUrl}
                          alt={doctor.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl bg-blue-50">
                          👨‍⚕️
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-lg truncate">
                        {doctor.name}
                      </h3>
                      <p className="text-blue-600 font-medium text-sm mb-1 truncate">
                        {doctor.specialization}
                      </p>
                      {doctor.qualifications && (
                        <p className="text-xs text-gray-500 truncate">
                          {doctor.qualifications}
                        </p>
                      )}
                    </div>
                    {doctor.isAvailable && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                        Available
                      </span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                    {doctor.experience && (
                      <div className="flex items-center gap-1">
                        <Award className="w-4 h-4 text-orange-500" />
                        <span>{doctor.experience}+ Years</span>
                      </div>
                    )}
                    {doctor.averageRating > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span>{doctor.averageRating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  {/* Hospital */}
                  {doctor.hospital && (
                    <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span className="truncate">{doctor.hospital.name}</span>
                      {doctor.hospital.location && (
                        <>
                          <span className="text-gray-300">•</span>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-gray-400" />
                            <span className="truncate">{doctor.hospital.location}</span>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Bio Preview */}
                  {doctor.bio && (
                    <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                      {doctor.bio}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      href={`/doctors/${doctor.id}`}
                      className="flex-1 text-center py-2.5 rounded-lg border border-blue-600 text-blue-600 font-medium hover:bg-blue-50 transition-colors"
                    >
                      View Profile
                    </Link>
                    {doctor.hospital && (
                      <Link
                        href={`/hospitals/${doctor.hospital.id}`}
                        className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                        title="View Hospital"
                      >
                        <Building2 className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="bg-blue-600 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Need Help Finding the Right Doctor?
          </h2>
          <p className="text-xl text-blue-100 mb-6">
            Our medical coordinators can help you find the perfect doctor for your needs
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
