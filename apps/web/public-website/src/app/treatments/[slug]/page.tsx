'use client';

import Link from 'next/link';
import { use } from 'react';
import { Heart, Activity, Baby, Sparkles, Smile, Leaf, ArrowRight, CheckCircle, Clock, DollarSign, Users } from 'lucide-react';

const treatmentData: Record<string, {
  name: string;
  description: string;
  longDescription: string;
  icon: any;
  color: string;
  bgColor: string;
  procedures: string[];
  benefits: string[];
  recoveryTime: string;
  costRange: string;
  successRate: string;
}> = {
  'cardiac-surgery': {
    name: 'Cardiac Surgery',
    description: 'Comprehensive heart care ranging from minimally invasive procedures to complex transplants.',
    longDescription: 'Our cardiac surgery program offers world-class treatment for all heart conditions. With state-of-the-art facilities and internationally trained surgeons, we provide comprehensive cardiac care including bypass surgery, valve replacement, and heart transplants. Our success rates match or exceed international standards while offering significant cost savings.',
    icon: Heart,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    procedures: [
      'Coronary Artery Bypass Grafting (CABG)',
      'Heart Valve Replacement / Repair',
      'Angioplasty & Stenting',
      'Heart Transplant',
      'Minimally Invasive Cardiac Surgery',
      'Arrhythmia Treatment',
    ],
    benefits: [
      'Internationally trained cardiac surgeons',
      'State-of-the-art cardiac catheterization labs',
      '24/7 cardiac emergency services',
      'Comprehensive post-operative care',
      'Cost savings up to 70% compared to Western countries',
    ],
    recoveryTime: '2-6 weeks',
    costRange: '$5,000 - $25,000',
    successRate: '98%',
  },
  'oncology-cancer': {
    name: 'Oncology (Cancer)',
    description: 'Advanced cancer treatment using the latest technology and multi-disciplinary tumor boards.',
    longDescription: 'Our oncology program provides comprehensive cancer care with the latest treatment modalities. We offer chemotherapy, radiation therapy, surgical oncology, and immunotherapy. Our multi-disciplinary tumor board ensures each patient receives personalized treatment plans. We maintain international quality standards with JCI accreditation.',
    icon: Activity,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    procedures: [
      'Breast Cancer Surgery',
      'Chemotherapy',
      'Radiation Therapy',
      'Bone Marrow Transplant',
      'Targeted Therapy',
      'Immunotherapy',
    ],
    benefits: [
      'JCI accredited cancer centers',
      'Multi-disciplinary tumor board',
      'Latest radiation therapy technology',
      'Comprehensive support services',
      'Cost savings up to 80%',
    ],
    recoveryTime: 'Varies by treatment',
    costRange: '$3,000 - $50,000',
    successRate: 'Varies by cancer type',
  },
  'ivf-fertility': {
    name: 'IVF & Fertility',
    description: 'Helping couples achieve their dream of parenthood with advanced reproductive technologies.',
    longDescription: 'Our IVF and fertility program has helped thousands of couples worldwide achieve their dream of parenthood. We offer the latest assisted reproductive technologies including IVF, ICSI, IUI, and egg freezing. Our success rates are among the highest globally, and we provide comprehensive support throughout the journey.',
    icon: Baby,
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    procedures: [
      'In Vitro Fertilization (IVF)',
      'Intracytoplasmic Sperm Injection (ICSI)',
      'Intrauterine Insemination (IUI)',
      'Egg Freezing',
      'Embryo Freezing',
      'Preimplantation Genetic Testing',
    ],
    benefits: [
      'High success rates (65-70% for women under 35)',
      'Experienced fertility specialists',
      'Modern embryology labs',
      'Comprehensive counseling',
      'Cost savings up to 75%',
    ],
    recoveryTime: '1-2 weeks',
    costRange: '$2,500 - $6,000 per cycle',
    successRate: '65-70%',
  },
  'cosmetic-surgery': {
    name: 'Cosmetic Surgery',
    description: 'Enhance your appearance with world-class cosmetic and reconstructive procedures.',
    longDescription: 'Our cosmetic surgery program offers a wide range of aesthetic and reconstructive procedures performed by board-certified plastic surgeons. We use the latest techniques and technology to ensure natural-looking results. All procedures are performed in accredited facilities with comprehensive pre and post-operative care.',
    icon: Sparkles,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    procedures: [
      'Rhinoplasty (Nose Job)',
      'Liposuction',
      'Breast Augmentation',
      'Hair Transplant',
      'Facelift',
      'Tummy Tuck',
    ],
    benefits: [
      'Board-certified plastic surgeons',
      'Natural-looking results',
      'Minimal scarring techniques',
      'Comprehensive aftercare',
      'Cost savings up to 70%',
    ],
    recoveryTime: '1-4 weeks',
    costRange: '$1,500 - $8,000',
    successRate: '95%+',
  },
  'dental-care': {
    name: 'Dental Care',
    description: 'Complete dental solutions from implants to full mouth rehabilitation.',
    longDescription: 'Our dental care program provides comprehensive oral health solutions including dental implants, cosmetic dentistry, and full mouth rehabilitation. We use premium materials and the latest technology to ensure long-lasting results. Our dental specialists have extensive experience in complex dental procedures.',
    icon: Smile,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50',
    procedures: [
      'Dental Implants',
      'All-on-4 Implants',
      'Full Mouth Rehabilitation',
      'Veneers',
      'Teeth Whitening',
      'Root Canal Treatment',
    ],
    benefits: [
      'Premium dental materials',
      'Experienced dental specialists',
      'Modern dental technology',
      'Comprehensive treatment plans',
      'Cost savings up to 80%',
    ],
    recoveryTime: '1-2 weeks',
    costRange: '$500 - $5,000',
    successRate: '98%',
  },
  'ayurveda-wellness': {
    name: 'Ayurveda & Wellness',
    description: 'Traditional healing combined with modern comfort for chronic conditions and rejuvenation.',
    longDescription: 'Our Ayurveda and wellness program combines ancient healing wisdom with modern comfort. We offer traditional Panchakarma detox, rejuvenation therapies, and treatments for chronic conditions. Our certified Ayurvedic doctors provide personalized treatment plans in serene, modern facilities.',
    icon: Leaf,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    procedures: [
      'Panchakarma Detox',
      'Rejuvenation Therapy',
      'Stress Management',
      'Weight Management',
      'Chronic Disease Management',
      'Beauty & Anti-Aging',
    ],
    benefits: [
      'Certified Ayurvedic doctors',
      'Authentic traditional treatments',
      'Modern comfortable facilities',
      'Holistic approach to health',
      'Cost-effective wellness programs',
    ],
    recoveryTime: 'Varies by treatment',
    costRange: '$500 - $3,000',
    successRate: 'Varies by condition',
  },
};

export default function TreatmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  const treatment = treatmentData[slug];

  if (!treatment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Treatment Not Found</h1>
          <p className="text-gray-600 mb-6">The treatment you're looking for doesn't exist.</p>
          <Link href="/treatments" className="text-blue-600 hover:text-blue-700 font-semibold">
            ← Back to Treatments
          </Link>
        </div>
      </div>
    );
  }

  const Icon = treatment.icon;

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
          <div className="flex items-center gap-4 mb-4">
            <Link href="/treatments" className="text-blue-600 hover:text-blue-700">
              ← Back to Treatments
            </Link>
          </div>
          <div className="flex items-start gap-6">
            <div className={`${treatment.bgColor} w-20 h-20 rounded-xl flex items-center justify-center`}>
              <Icon className={`${treatment.color} h-10 w-10`} />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                {treatment.name}
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl">
                {treatment.description}
              </p>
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
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About {treatment.name}</h2>
              <p className="text-gray-700 leading-relaxed">{treatment.longDescription}</p>
            </div>

            {/* Procedures */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Procedures</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {treatment.procedures.map((procedure, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{procedure}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Benefits */}
            <div className="bg-white rounded-xl shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose Us</h2>
              <ul className="space-y-3">
                {treatment.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Treatment Overview</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Recovery Time</p>
                    <p className="font-semibold text-gray-900">{treatment.recoveryTime}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Cost Range</p>
                    <p className="font-semibold text-gray-900">{treatment.costRange}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Success Rate</p>
                    <p className="font-semibold text-gray-900">{treatment.successRate}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-sm p-6 text-white">
              <h3 className="text-xl font-bold mb-3">Get a Free Consultation</h3>
              <p className="text-blue-100 mb-6">
                Speak with our medical advisors to learn more about this treatment and get a personalized quote.
              </p>
              <Link
                href="/contact"
                className="block w-full bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition text-center"
              >
                Request Consultation
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
