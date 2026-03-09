import Link from 'next/link';
import { 
  Heart, 
  Activity, 
  Baby, 
  Sparkles, 
  Smile, 
  Leaf,
  CheckCircle,
  Users,
  Award,
  Globe,
  ArrowRight,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';

export default function HomePage() {
  const treatments = [
    {
      name: 'Cardiac Surgery',
      description: 'Bypass, valves and complex heart procedures',
      icon: Heart,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      name: 'Oncology (Cancer)',
      description: 'Advanced cancer care with precision medicine',
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      name: 'IVF & Fertility',
      description: 'Comprehensive fertility solutions',
      icon: Baby,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
    {
      name: 'Cosmetic Surgery',
      description: 'Aesthetic enhancements and reconstruction',
      icon: Sparkles,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      name: 'Dental Care',
      description: 'Implants, smile design and rehabilitation',
      icon: Smile,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50',
    },
    {
      name: 'Ayurveda & Wellness',
      description: 'Holistic healing and rejuvenation',
      icon: Leaf,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ];

  const benefits = [
    { icon: CheckCircle, text: 'World-class medical facilities' },
    { icon: CheckCircle, text: 'Affordable treatment costs' },
    { icon: CheckCircle, text: 'Experienced doctors and surgeons' },
    { icon: CheckCircle, text: '24/7 patient support' },
    { icon: CheckCircle, text: 'Travel and accommodation assistance' },
    { icon: CheckCircle, text: 'Multilingual support' },
  ];

  const stats = [
    { number: '50,000+', label: 'Patients Served' },
    { number: '500+', label: 'Partner Hospitals' },
    { number: '100+', label: 'Countries' },
    { number: '98%', label: 'Satisfaction Rate' },
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-blue-600">
                AstraVeda Global Care
              </Link>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <Link href="/treatments" className="text-gray-700 hover:text-blue-600">
                Treatments
              </Link>
              <Link href="/hospitals" className="text-gray-700 hover:text-blue-600">
                Hospitals
              </Link>
              <Link href="/doctors" className="text-gray-700 hover:text-blue-600">
                Doctors
              </Link>
              <Link href="/testimonials" className="text-gray-700 hover:text-blue-600">
                Testimonials
              </Link>
              <Link href="/blog" className="text-gray-700 hover:text-blue-600">
                Blog
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-blue-600">
                About
              </Link>
              <Link href="/contact" className="text-gray-700 hover:text-blue-600">
                Contact
              </Link>
              <Link
                href="/patient-dashboard"
                className="text-gray-700 hover:text-blue-600"
              >
                Patient Portal
              </Link>
              <Link
                href="/patient-dashboard/login"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              World-Class Medical Care
              <br />
              <span className="text-blue-600">At Affordable Prices</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Connect with top-rated hospitals and experienced doctors for your
              medical journey. Get quality healthcare at a fraction of the cost.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/treatments"
                className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition inline-flex items-center justify-center"
              >
                Browse Treatments
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="/contact"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-50 transition border-2 border-blue-600"
              >
                Get Free Consultation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Treatments Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our Specialties
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive medical treatments across multiple specialties
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {treatments.map((treatment, index) => {
              const Icon = treatment.icon;
              return (
                <Link
                  key={index}
                  href={`/treatments/${treatment.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className={`${treatment.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                    <Icon className={`${treatment.color} h-6 w-6`} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {treatment.name}
                  </h3>
                  <p className="text-gray-600">{treatment.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Why Choose AstraVeda Global Care?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                We provide end-to-end support for your medical journey, from
                initial consultation to post-treatment care.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={index} className="flex items-start">
                      <Icon className="h-6 w-6 text-green-600 mr-3 mt-1 flex-shrink-0" />
                      <span className="text-gray-700">{benefit.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-8 rounded-xl">
              <div className="space-y-6">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-blue-600 mr-4" />
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Expert Medical Team
                    </h3>
                    <p className="text-gray-600">
                      Board-certified doctors and surgeons
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Award className="h-8 w-8 text-blue-600 mr-4" />
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Accredited Hospitals
                    </h3>
                    <p className="text-gray-600">
                      JCI and NABH certified facilities
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Globe className="h-8 w-8 text-blue-600 mr-4" />
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Global Network
                    </h3>
                    <p className="text-gray-600">
                      Hospitals across multiple countries
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Start Your Medical Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Get a free consultation and treatment plan tailored to your needs
          </p>
          <Link
            href="/contact"
            className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition inline-block"
          >
            Contact Us Today
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-white mb-4">AstraVeda Global Care</h3>
              <p className="text-gray-400">
                Your trusted partner for medical tourism and healthcare
                services.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/treatments" className="hover:text-white">
                    Treatments
                  </Link>
                </li>
                <li>
                  <Link href="/hospitals" className="hover:text-white">
                    Hospitals
                  </Link>
                </li>
                <li>
                  <Link href="/testimonials" className="hover:text-white">
                    Testimonials
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-white">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Patients</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/patient-dashboard" className="hover:text-white">
                    Patient Portal
                  </Link>
                </li>
                <li>
                  <Link href="/patient-dashboard/login" className="hover:text-white">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/patient-dashboard/register" className="hover:text-white">
                    Register
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <Phone className="h-4 w-4 mr-2" />
                  <span>+1 (555) 123-4567</span>
                </li>
                <li className="flex items-center">
                  <Mail className="h-4 w-4 mr-2" />
                  <span>info@astraveda-global-care.com</span>
                </li>
                <li className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>Global Medical Tourism Platform</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 AstraVeda Global Care. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
