import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Award, Check, Star, Building2, Clock, DollarSign, Phone, ArrowRight, Users, Stethoscope } from 'lucide-react';
import { ActivityFeed, TrustBadges } from '@/components/social-proof';
import DoctorList from '@/components/hospital/DoctorList';
import HospitalSchema from '@/components/seo/HospitalSchema';

const hospitalData: Record<string, any> = {
    'manipal-hospital': {
        name: 'Manipal Hospital',
        city: 'Bangalore',
        tagline: 'India\'s Leading Multi-Specialty Healthcare Provider',
        description: 'Manipal Hospital is renowned for its comprehensive tertiary care services and cutting-edge medical technology, making it a preferred choice for complex procedures.',
        image: '/images/hospital_manipal.png',
        accreditations: ['JCI', 'NABH', 'ISO 9001:2015'],
        established: '1991',
        beds: '650+',
        specialties: ['Cardiac Sciences', 'Oncology', 'Neurosciences', 'Orthopedics', 'Organ Transplants', 'Gastroenterology', 'IVF & Fertility', 'Robotic Surgery'],
        keyFeatures: [
            'State-of-the-art Operation Theaters',
            'Advanced ICU & CCU facilities',
            '24/7 Emergency care',
            'International patient coordination',
            'Multilingual staff',
            'Cashless insurance processing'
        ],
        departments: [
            { name: 'Cardiac Sciences', doctors: '15+', procedures: '2000+/year' },
            { name: 'Oncology', doctors: '20+', procedures: '5000+/year' },
            { name: 'Neurosciences', doctors: '12+', procedures: '1500+/year' }
        ]
    },
    default: {
        name: 'Partner Hospital',
        city: 'Karnataka',
        tagline: 'Premium Multi-Specialty Healthcare',
        description: 'A leading healthcare facility providing comprehensive medical services with advanced technology and experienced specialists.',
        image: '/images/hospital_manipal.png',
        accreditations: ['N ABH'],
        established: '2000',
        beds: '300+',
        specialties: ['Multi-specialty Care', 'Advanced Treatments'],
        keyFeatures: ['Modern Facilities', '24/7 Care'],
        departments: [{ name: 'General Medicine', doctors: '10+', procedures: '1000+/year' }]
    }
};

export default async function HospitalDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const hospital = hospitalData[slug] || { ...hospitalData.default, name: slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') };

    return (
        <main className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-primary-dark to-primary text-white py-20 md:py-28">
                <div className="absolute inset-0 opacity-10">
                    <Image
                        src={hospital.image}
                        alt={hospital.name}
                        fill
                        className="object-cover"
                    />
                </div>
                <div className="container mx-auto px-4 relative z-10">
                    <HospitalSchema
                        name={hospital.name}
                        description={hospital.description}
                        image={hospital.image}
                        address={{
                            streetAddress: "Kempapura, Hebbal",
                            addressLocality: hospital.city,
                            addressRegion: "Karnataka",
                            postalCode: "560024",
                            addressCountry: "IN"
                        }}
                        telephone="+918660025993"
                        geo={{
                            latitude: 12.9716, // Simplified for demo
                            longitude: 77.5946
                        }}
                    />
                    <div className="max-w-4xl">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/20 backdrop-blur-sm rounded-full border border-secondary/30 mb-4">
                            <Building2 className="w-4 h-4 text-secondary" />
                            <span className="text-secondary font-medium text-sm">Partner Hospital</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-3 leading-tight">
                            {hospital.name}
                        </h1>
                        <div className="flex flex-wrap gap-4 text-white/90 mb-4">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                <span>{hospital.city}, India</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Award className="w-5 h-5" />
                                <span>{hospital.accreditations.join(', ')} Accredited</span>
                            </div>
                        </div>
                        <p className="text-xl md:text-2xl text-white/90 max-w-3xl font-body">
                            {hospital.tagline}
                        </p>
                    </div>
                </div>
            </section>



            {/* Main Content */}
            <div className="container mx-auto px-4 py-16 md:py-20">
                <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
                    {/* Main Content Column */}
                    <div className="lg:col-span-2 space-y-10 md:space-y-12">
                        {/* Overview */}
                        <div>
                            <h2 className="text-2xl md:text-3xl font-heading font-bold text-gray-900 mb-4 md:mb-6">About {hospital.name}</h2>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed mb-6 md:mb-8">
                                {hospital.description}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                                <div className="bg-primary/10 rounded-xl p-4 md:p-6 text-center">
                                    <div className="text-2xl md:text-3xl font-bold text-primary mb-1">{hospital.established}</div>
                                    <div className="text-sm text-gray-600">Established</div>
                                </div>
                                <div className="bg-primary/10 rounded-xl p-4 md:p-6 text-center">
                                    <div className="text-2xl md:text-3xl font-bold text-primary mb-1">{hospital.beds}</div>
                                    <div className="text-sm text-gray-600">Beds</div>
                                </div>
                                <div className="bg-primary/10 rounded-xl p-4 md:p-6 text-center">
                                    <div className="text-2xl md:text-3xl font-bold text-primary mb-1">{hospital.accreditations.length}</div>
                                    <div className="text-sm text-gray-600">Accreditations</div>
                                </div>
                            </div>
                        </div>

                        {/* Key Features */}
                        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6 md:p-8 border border-primary/20">
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Why Choose {hospital.name}?</h3>
                            <div className="grid md:grid-cols-2 gap-3 md:gap-4">
                                {hospital.keyFeatures.map((feature: string, i: number) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                        <span className="text-sm md:text-base text-gray-700">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Trust Badges & Certifications */}
                        <TrustBadges
                            resourceType="HOSPITAL"
                            resourceId={slug}
                            layout="grid"
                            showDescription={true}
                        />

                        {/* Medical Specialties */}
                        <div>
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Medical Specialties</h3>
                            <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
                                {hospital.specialties.map((specialty: string, i: number) => (
                                    <div key={i} className="flex items-center gap-3 bg-white rounded-xl p-4 border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all">
                                        <Star className="w-5 h-5 text-secondary flex-shrink-0" />
                                        <span className="text-sm md:text-base font-semibold text-gray-900">{specialty}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Departments */}
                        <div>
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Key Departments</h3>
                            <div className="space-y-3 md:space-y-4">
                                {hospital.departments.map((dept: any, i: number) => (
                                    <div key={i} className="bg-white rounded-xl p-5 md:p-6 border border-gray-100 hover:shadow-md transition-all">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-start gap-3">
                                                <Stethoscope className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                                                <div>
                                                    <h4 className="font-bold text-gray-900 text-base md:text-lg mb-2">{dept.name}</h4>
                                                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-xs md:text-sm text-gray-600">
                                                        <span className="flex items-center gap-1">
                                                            <Users className="w-4 h-4" />
                                                            {dept.doctors} specialists
                                                        </span>
                                                        <span>{dept.procedures} annually</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <ArrowRight className="w-5 h-5 text-primary flex-shrink-0" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Medical Team */}
                        <div>
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Medical Team</h3>
                            <DoctorList hospitalSlug={slug} />
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-4 md:space-y-6">
                            {/* Activity Feed */}
                            <ActivityFeed
                                resourceType="HOSPITAL"
                                resourceId={slug}
                                limit={5}
                            />

                            {/* CTA Card */}
                            <div className="bg-gradient-to-br from-primary to-primary-dark text-white rounded-2xl p-6 md:p-8 shadow-xl">
                                <h3 className="text-lg md:text-xl font-heading font-bold mb-3 md:mb-4">Get Treatment Quote</h3>
                                <p className="text-white/90 mb-4 md:mb-6 text-sm md:text-base leading-relaxed">
                                    Receive a personalized treatment plan and cost estimate from {hospital.name}.
                                </p>
                                <Link
                                    href={`/get-treatment-plan?hospital=${slug}`}
                                    className="block w-full bg-secondary hover:bg-secondary/90 text-primary-dark font-bold py-3 md:py-4 rounded-xl text-center transition-all shadow-lg mb-3 text-sm md:text-base"
                                >
                                    Request Quote
                                </Link>
                                <a
                                    href="tel:+918660025993"
                                    className="block w-full bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold py-3 md:py-4 rounded-xl text-center border border-white/30 transition-all flex items-center justify-center gap-2 text-sm md:text-base"
                                >
                                    <Phone className="w-4 h-4" />
                                    Call +91 8660025993
                                </a>
                                <p className="text-white/70 text-xs text-center mt-3 md:mt-4">
                                    Response within 24 hours
                                </p>
                            </div>

                            {/* Quick Info */}
                            <div className="bg-gray-50 rounded-2xl p-5 md:p-6 border border-gray-100">
                                <h4 className="font-semibold text-gray-900 mb-3 md:mb-4 text-base md:text-lg">Hospital Info</h4>
                                <div className="space-y-3 md:space-y-4 text-sm">
                                    <div className="flex items-start gap-2">
                                        <Clock className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                        <div>
                                            <div className="font-medium text-gray-900">24/7 Emergency</div>
                                            <div className="text-gray-600 text-xs md:text-sm">Round-the-clock care</div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <DollarSign className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                        <div>
                                            <div className="font-medium text-gray-900">Cost Savings</div>
                                            <div className="text-gray-600 text-xs md:text-sm">60-80% vs USA/UK</div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <Users className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                        <div>
                                            <div className="font-medium text-gray-900">International Team</div>
                                            <div className="text-gray-600 text-xs md:text-sm">Dedicated coordinators</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Accreditations */}
                            <div className="bg-white rounded-2xl p-5 md:p-6 border border-gray-200">
                                <h4 className="font-semibold text-gray-900 mb-3 md:mb-4 text-base md:text-lg">Accreditations</h4>
                                <div className="flex flex-wrap gap-2">
                                    {hospital.accreditations.map((acc: string, i: number) => (
                                        <span key={i} className="px-3 py-2 bg-primary/10 text-primary font-semibold text-xs md:text-sm rounded-lg border border-primary/20">
                                            {acc}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main >
    );
}
