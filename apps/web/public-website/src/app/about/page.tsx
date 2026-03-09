import Link from 'next/link';
import { Users, Award, Globe, Heart, CheckCircle } from 'lucide-react';

export default function AboutPage() {
  const values = [
    {
      icon: Heart,
      title: 'Patient-Centered Care',
      description: 'Every decision we make prioritizes patient well-being and outcomes.',
    },
    {
      icon: Award,
      title: 'Quality Excellence',
      description: 'We partner only with accredited hospitals and certified medical professionals.',
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'Connecting patients worldwide with the best medical facilities.',
    },
    {
      icon: Users,
      title: 'Trusted Partnership',
      description: 'Building long-term relationships based on transparency and trust.',
    },
  ];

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
            About AstraVeda Global Care
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl">
            Your trusted partner in medical tourism, connecting patients with
            world-class healthcare providers.
          </p>
        </div>
      </div>

      {/* Mission Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-xl shadow-sm p-8 md:p-12 mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-lg text-gray-600 leading-relaxed mb-4">
            At AstraVeda Global Care, we believe that quality healthcare should be accessible
            to everyone, regardless of geographical boundaries. Our mission is to
            bridge the gap between patients seeking affordable, world-class medical
            care and top-tier healthcare providers around the globe.
          </p>
          <p className="text-lg text-gray-600 leading-relaxed">
            We provide end-to-end support throughout your medical journey, from
            initial consultation and treatment planning to post-treatment care and
            follow-up. Our dedicated team ensures that every patient receives
            personalized attention and the highest standard of care.
          </p>
        </div>

        {/* Values */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Our Core Values
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div key={index} className="bg-white rounded-xl shadow-sm p-6 text-center">
                  <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {value.title}
                  </h3>
                  <p className="text-gray-600">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="bg-white rounded-xl shadow-sm p-8 md:p-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Why Choose AstraVeda Global Care?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start">
              <CheckCircle className="h-6 w-6 text-green-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Accredited Hospitals
                </h3>
                <p className="text-gray-600">
                  All our partner hospitals are JCI, NABH, or internationally
                  accredited, ensuring the highest standards of care.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <CheckCircle className="h-6 w-6 text-green-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Experienced Doctors
                </h3>
                <p className="text-gray-600">
                  Our network includes board-certified doctors and surgeons with
                  years of experience in their respective specialties.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <CheckCircle className="h-6 w-6 text-green-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Cost Savings
                </h3>
                <p className="text-gray-600">
                  Save up to 70% on medical costs compared to treatment in
                  Western countries, without compromising on quality.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <CheckCircle className="h-6 w-6 text-green-600 mr-3 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Complete Support
                </h3>
                <p className="text-gray-600">
                  From visa assistance to travel arrangements and post-treatment
                  care, we handle every aspect of your medical journey.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-blue-600 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Start Your Medical Journey?
          </h2>
          <Link
            href="/contact"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition inline-block"
          >
            Get Free Consultation
          </Link>
        </div>
      </div>
    </div>
  );
}
