import Link from 'next/link';
import { Heart, Activity, Baby, Sparkles, Smile, Leaf, ArrowRight } from 'lucide-react';

export default function TreatmentsPage() {
  const treatments = [
    {
      name: 'Cardiac Surgery',
      description: 'Comprehensive heart care ranging from minimally invasive procedures to complex transplants.',
      icon: Heart,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      procedures: [
        'Coronary Artery Bypass (CABG)',
        'Valve Replacement / Repair',
        'Angioplasty / Stenting',
        'Heart Transplant',
      ],
    },
    {
      name: 'Oncology (Cancer)',
      description: 'Advanced cancer treatment using the latest technology and multi-disciplinary tumor boards.',
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      procedures: [
        'Breast Cancer Surgery',
        'Chemotherapy',
        'Radiation Therapy',
        'Bone Marrow Transplant',
      ],
    },
    {
      name: 'IVF & Fertility',
      description: 'Helping couples achieve their dream of parenthood with advanced reproductive technologies.',
      icon: Baby,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
      procedures: ['IVF Cycle', 'ICSI', 'IUI', 'Egg Freezing'],
    },
    {
      name: 'Cosmetic Surgery',
      description: 'Enhance your appearance with world-class cosmetic and reconstructive procedures.',
      icon: Sparkles,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      procedures: ['Rhinoplasty', 'Liposuction', 'Breast Augmentation', 'Hair Transplant'],
    },
    {
      name: 'Dental Care',
      description: 'Complete dental solutions from implants to full mouth rehabilitation.',
      icon: Smile,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50',
      procedures: ['Dental Implants', 'All-on-4 Implants', 'Full Mouth Rehab', 'Veneers'],
    },
    {
      name: 'Ayurveda & Wellness',
      description: 'Traditional healing combined with modern comfort for chronic conditions and rejuvenation.',
      icon: Leaf,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      procedures: ['Panchakarma Detox', 'Rejuvenation Therapy', 'Stress Management', 'Weight Management'],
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
            Medical Treatments & Services
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl">
            Explore our comprehensive range of medical specialties and treatments
            offered by world-class hospitals and experienced doctors.
          </p>
        </div>
      </div>

      {/* Treatments Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {treatments.map((treatment, index) => {
            const Icon = treatment.icon;
            // Map treatment names to slugs that match detail pages
            const slugMap: Record<string, string> = {
              'Cardiac Surgery': 'cardiac-surgery',
              'Oncology (Cancer)': 'oncology-cancer',
              'IVF & Fertility': 'ivf-fertility',
              'Cosmetic Surgery': 'cosmetic-surgery',
              'Dental Care': 'dental-care',
              'Ayurveda & Wellness': 'ayurveda-wellness',
            };
            const slug = slugMap[treatment.name] || treatment.name.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '').replace('&', 'and');
            return (
              <div
                key={index}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6"
              >
                <div className={`${treatment.bgColor} w-14 h-14 rounded-lg flex items-center justify-center mb-4`}>
                  <Icon className={`${treatment.color} h-7 w-7`} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {treatment.name}
                </h2>
                <p className="text-gray-600 mb-4">{treatment.description}</p>
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Common Procedures:</h3>
                  <ul className="space-y-1">
                    {treatment.procedures.map((procedure, idx) => (
                      <li key={idx} className="text-sm text-gray-600 flex items-center">
                        <span className="text-blue-600 mr-2">•</span>
                        {procedure}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={`/treatments/${slug}`}
                  className="text-blue-600 font-semibold hover:text-blue-700 inline-flex items-center"
                >
                  Learn More
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-blue-600 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Need Help Choosing a Treatment?
          </h2>
          <p className="text-xl text-blue-100 mb-6">
            Our medical advisors can help you find the right treatment for your needs
          </p>
          <Link
            href="/contact"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition inline-block"
          >
            Speak with an Advisor
          </Link>
        </div>
      </div>
    </div>
  );
}
