'use client';

import Link from 'next/link';
import { use } from 'react';
import { Building2, Star, MapPin, Phone, Mail, Award, Users, CheckCircle, Clock, Globe } from 'lucide-react';

const hospitalData: Record<string, any> = {
  '1': {
    name: 'Apollo Hospitals',
    location: 'Delhi, India',
    country: 'India',
    rating: 4.8,
    specialties: ['Cardiac Surgery', 'Oncology', 'Orthopedics', 'Neurology', 'Transplant'],
    description: 'One of India\'s leading healthcare providers with world-class facilities.',
    longDescription: 'Apollo Hospitals is one of India\'s largest and most trusted healthcare groups. With over 40 years of experience, we have treated millions of patients from across the globe. Our state-of-the-art facilities, internationally trained doctors, and commitment to excellence make us a preferred destination for medical tourism.',
    cases: 1250,
    established: 1983,
    accreditation: 'JCI Accredited',
    beds: 10000,
    doctors: 7000,
    languages: ['English', 'Hindi', 'Arabic', 'French'],
    facilities: [
      '24/7 Emergency Services',
      'Advanced ICU',
      'Robotic Surgery',
      'Telemedicine',
      'International Patient Services',
      'Airport Pickup & Drop',
      'Translation Services',
    ],
  },
  '2': {
    name: 'Fortis Healthcare',
    location: 'Mumbai, India',
    country: 'India',
    rating: 4.7,
    specialties: ['Cardiac Surgery', 'Neurology', 'Transplant', 'Oncology', 'Orthopedics'],
    description: 'Comprehensive healthcare services with advanced medical technology.',
    longDescription: 'Fortis Healthcare is a leading integrated healthcare delivery service provider in India. Our healthcare verticals primarily comprise hospitals, diagnostics, and day care specialty facilities. We are committed to clinical excellence, patient safety, and quality care.',
    cases: 980,
    established: 1996,
    accreditation: 'JCI Accredited',
    beds: 4000,
    doctors: 3000,
    languages: ['English', 'Hindi', 'Arabic'],
    facilities: [
      '24/7 Emergency Services',
      'Advanced Cardiac Care',
      'Organ Transplant Program',
      'International Patient Desk',
      'Travel Assistance',
      'Accommodation Support',
    ],
  },
  '3': {
    name: 'Max Healthcare',
    location: 'Delhi, India',
    country: 'India',
    rating: 4.6,
    specialties: ['Oncology', 'IVF', 'Cosmetic Surgery', 'Cardiac Surgery', 'Orthopedics'],
    description: 'Multi-specialty healthcare provider with international standards.',
    longDescription: 'Max Healthcare is one of India\'s leading healthcare organizations. We are committed to providing world-class healthcare services through our network of hospitals. Our focus on clinical excellence, patient safety, and quality care has made us a trusted name in healthcare.',
    cases: 850,
    established: 2001,
    accreditation: 'NABH Accredited',
    beds: 3000,
    doctors: 2500,
    languages: ['English', 'Hindi', 'Arabic', 'Spanish'],
    facilities: [
      '24/7 Emergency Services',
      'Advanced Cancer Care',
      'IVF Center',
      'Cosmetic Surgery Unit',
      'International Patient Services',
      'Visa Assistance',
    ],
  },
  '4': {
    name: 'Manipal Hospitals',
    location: 'Bangalore, India',
    country: 'India',
    rating: 4.5,
    specialties: ['Cardiac Surgery', 'Dental', 'Ayurveda', 'Orthopedics', 'Neurology'],
    description: 'Trusted healthcare provider with holistic treatment approaches.',
    longDescription: 'Manipal Hospitals is one of India\'s largest healthcare networks. We combine modern medical technology with traditional healing approaches. Our commitment to patient care and clinical excellence has made us a preferred choice for patients from around the world.',
    cases: 720,
    established: 1991,
    accreditation: 'NABH Accredited',
    beds: 5000,
    doctors: 4000,
    languages: ['English', 'Hindi', 'Kannada', 'Arabic'],
    facilities: [
      '24/7 Emergency Services',
      'Holistic Care Center',
      'Ayurveda Department',
      'Dental Implant Center',
      'International Patient Services',
      'Cultural Support',
    ],
  },
};

export default function HospitalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const hospital = hospitalData[id];

  if (!hospital) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Hospital Not Found</h1>
          <p className="text-gray-600 mb-6">The hospital you're looking for doesn't exist.</p>
          <Link href="/hospitals" className="text-blue-600 hover:text-blue-700 font-semibold">
            ← Back to Hospitals
          </Link>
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
          <div className="flex items-center gap-4 mb-4">
            <Link href="/hospitals" className="text-blue-600 hover:text-blue-700">
              ← Back to Hospitals
            </Link>
          </div>
          <div className="flex items-start gap-6">
            <div className="bg-blue-50 p-4 rounded-xl">
              <Building2 className="h-12 w-12 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                    {hospital.name}
                  </h1>
                  <div className="flex items-center gap-4 text-gray-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      <span>{hospital.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="font-semibold">{hospital.rating}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xl text-gray-600">{hospital.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About {hospital.name}</h2>
              <p className="text-gray-700 leading-relaxed">{hospital.longDescription}</p>
            </div>

            {/* Specialties */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Specialties</h2>
              <div className="flex flex-wrap gap-3">
                {hospital.specialties.map((specialty: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full font-medium"
                  >
                    {specialty}
                  </span>
                ))}
              </div>
            </div>

            {/* Facilities */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Facilities & Services</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {hospital.facilities.map((facility: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{facility}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Hospital Overview</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Award className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Accreditation</p>
                    <p className="font-semibold text-gray-900">{hospital.accreditation}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Established</p>
                    <p className="font-semibold text-gray-900">{hospital.established}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Cases Treated</p>
                    <p className="font-semibold text-gray-900">{hospital.cases.toLocaleString()}+</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Beds</p>
                    <p className="font-semibold text-gray-900">{hospital.beds.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Doctors</p>
                    <p className="font-semibold text-gray-900">{hospital.doctors.toLocaleString()}+</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Languages</p>
                    <p className="font-semibold text-gray-900">{hospital.languages.join(', ')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-sm p-6 text-white">
              <h3 className="text-xl font-bold mb-3">Get a Quote</h3>
              <p className="text-blue-100 mb-6">
                Contact us to get a personalized treatment quote from {hospital.name}.
              </p>
              <Link
                href="/contact"
                className="block w-full bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition text-center"
              >
                Request Quote
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
