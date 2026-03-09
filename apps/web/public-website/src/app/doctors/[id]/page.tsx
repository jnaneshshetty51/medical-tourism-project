'use client';

import { useState, useEffect } from 'react';
import { use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Stethoscope, Star, MapPin, Award, Clock, Building2, 
  Phone, Mail, Globe, CheckCircle, ArrowLeft, Users, TrendingUp 
} from 'lucide-react';

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualifications?: string;
  experience?: number;
  photoUrl?: string;
  bio?: string;
  languages: string[];
  averageRating: number;
  totalCases: number;
  successfulCases: number;
  successRate: string;
  isAvailable: boolean;
  hospital?: {
    id: string;
    name: string;
    slug: string;
    location: string;
    address?: string;
    phone?: string;
    email?: string;
    website?: string;
  };
  testimonials: Array<{
    id: string;
    rating: number;
    comment: string;
    patientName: string;
    date: string;
  }>;
}

export default function DoctorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/public/doctors/${id}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError('Doctor not found');
          } else {
            throw new Error('Failed to load doctor');
          }
          return;
        }
        const data = await response.json();
        setDoctor(data.doctor);
      } catch (err) {
        console.error(err);
        setError('Unable to load doctor details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchDoctor();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading doctor profile...</p>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="text-2xl font-bold text-blue-600">
                AstraVeda Global Care
              </Link>
            </div>
          </div>
        </nav>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <Stethoscope className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Doctor Not Found</h1>
            <p className="text-gray-600 mb-6">{error || 'The doctor you\'re looking for doesn\'t exist.'}</p>
            <Link href="/doctors" className="text-blue-600 hover:text-blue-700 font-semibold">
              ← Back to Doctors
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
              <Link href="/doctors" className="text-gray-700 hover:text-blue-600">
                Doctors
              </Link>
              <Link href="/contact" className="text-gray-700 hover:text-blue-600">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link 
            href="/doctors"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Doctors
          </Link>
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="relative w-32 h-32 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-4 border-white shadow-lg">
              {doctor.photoUrl ? (
                <Image
                  src={doctor.photoUrl}
                  alt={doctor.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl bg-blue-50">
                  👨‍⚕️
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                {doctor.name}
              </h1>
              <p className="text-xl text-blue-600 font-semibold mb-4">
                {doctor.specialization}
              </p>
              {doctor.qualifications && (
                <p className="text-gray-600 mb-4">{doctor.qualifications}</p>
              )}
              <div className="flex flex-wrap items-center gap-4">
                {doctor.averageRating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                    <span className="font-semibold text-gray-900">{doctor.averageRating.toFixed(1)}</span>
                    <span className="text-gray-500">({doctor.totalCases} cases)</span>
                  </div>
                )}
                {doctor.isAvailable && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    Available Now
                  </span>
                )}
                {doctor.experience && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <Award className="w-4 h-4" />
                    <span>{doctor.experience}+ Years Experience</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            {doctor.bio && (
              <div className="bg-white rounded-xl shadow-sm p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">About Dr. {doctor.name.split(' ')[0]}</h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{doctor.bio}</p>
              </div>
            )}

            {/* Experience & Stats */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Experience & Statistics</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{doctor.totalCases}</p>
                  <p className="text-sm text-gray-600">Total Cases</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{doctor.successRate}%</p>
                  <p className="text-sm text-gray-600">Success Rate</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <Award className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{doctor.experience || 'N/A'}</p>
                  <p className="text-sm text-gray-600">Years Experience</p>
                </div>
              </div>
            </div>

            {/* Languages */}
            {doctor.languages && doctor.languages.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Languages Spoken</h2>
                <div className="flex flex-wrap gap-2">
                  {doctor.languages.map((language, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full font-medium"
                    >
                      {language}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Testimonials */}
            {doctor.testimonials && doctor.testimonials.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Patient Testimonials</h2>
                <div className="space-y-6">
                  {doctor.testimonials.map((testimonial) => (
                    <div key={testimonial.id} className="border-l-4 border-blue-500 pl-4">
                      <div className="flex items-center gap-2 mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < testimonial.rating
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="text-sm text-gray-500 ml-2">
                          {testimonial.patientName} • {new Date(testimonial.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{testimonial.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Hospital Info */}
            {doctor.hospital && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Hospital</h3>
                <div className="space-y-3">
                  <div>
                    <Link
                      href={`/hospitals/${doctor.hospital.id}`}
                      className="text-blue-600 hover:text-blue-700 font-semibold text-lg"
                    >
                      {doctor.hospital.name}
                    </Link>
                  </div>
                  {doctor.hospital.location && (
                    <div className="flex items-start gap-2 text-gray-600">
                      <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                      <span>{doctor.hospital.location}</span>
                    </div>
                  )}
                  {doctor.hospital.address && (
                    <div className="flex items-start gap-2 text-gray-600">
                      <Building2 className="w-4 h-4 mt-1 flex-shrink-0" />
                      <span>{doctor.hospital.address}</span>
                    </div>
                  )}
                  {doctor.hospital.phone && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="w-4 h-4" />
                      <a href={`tel:${doctor.hospital.phone}`} className="hover:text-blue-600">
                        {doctor.hospital.phone}
                      </a>
                    </div>
                  )}
                  {doctor.hospital.email && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="w-4 h-4" />
                      <a href={`mailto:${doctor.hospital.email}`} className="hover:text-blue-600">
                        {doctor.hospital.email}
                      </a>
                    </div>
                  )}
                  {doctor.hospital.website && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Globe className="w-4 h-4" />
                      <a 
                        href={doctor.hospital.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="hover:text-blue-600"
                      >
                        Visit Website
                      </a>
                    </div>
                  )}
                </div>
                <Link
                  href={`/hospitals/${doctor.hospital.id}`}
                  className="block w-full mt-4 text-center bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  View Hospital Details
                </Link>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Get Started</h3>
              <div className="space-y-3">
                <Link
                  href="/contact"
                  className="block w-full text-center bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  Request Consultation
                </Link>
                <Link
                  href="/contact"
                  className="block w-full text-center border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Contact Coordinator
                </Link>
              </div>
            </div>

            {/* Qualifications */}
            {doctor.qualifications && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Qualifications</h3>
                <div className="space-y-2">
                  {doctor.qualifications.split(',').map((qual, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span className="text-gray-700">{qual.trim()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
