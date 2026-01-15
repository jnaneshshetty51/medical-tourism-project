import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Building2, Plane, Cloud, Hotel, DollarSign, ArrowRight, Check, Star } from 'lucide-react';

const cityData: Record<string, any> = {
    bangalore: {
        name: 'Bangalore',
        tagline: 'India\'s Medical Excellence Hub',
        description: 'Bangalore stands as India\'s premier medical tourism destination, combining world-class healthcare infrastructure with a cosmopolitan environment perfect for international patients.',
        image: '/images/city_bangalore.png',
        climate: 'Pleasant year-round, 15-30°C',
        airport: 'Kempegowda International Airport (30km)',
        specialties: ['Cardiac Surgery', 'Oncology', 'IVF & Fertility', 'Neurosurgery', 'Organ Transplants'],
        hospitals: [
            { name: 'Manipal Hospital', accreditation: 'JCI, NABH', specialties: 'Multi-specialty, Oncology' },
            { name: 'Aster CMI', accreditation: 'JCI, NABH', specialties: 'Transplants, Robotics' },
            { name: 'Narayana Health', accreditation: 'NABH', specialties: 'Cardiac, Oncology' }
        ]
    },
    default: {
        name: 'Karnataka',
        tagline: 'Premium Medical Care Destination',
        description: 'Explore world-class healthcare facilities in Karnataka\'s leading medical hubs.',
        image: '/images/city_bangalore.png',
        climate: 'Varies by region',
        airport: 'Well-connected airports',
        specialties: ['Multi-specialty Care', 'Advanced Treatments'],
        hospitals: [
            { name: 'Leading Hospital', accreditation: 'NABH', specialties: 'Multi-specialty' }
        ]
    }
};

export default async function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const city = cityData[slug] || { ...cityData.default, name: slug.charAt(0).toUpperCase() + slug.slice(1) };

    return (
        <main className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-primary-dark to-primary text-white py-20 md:py-28">
                <div className="absolute inset-0 opacity-10">
                    <Image
                        src={city.image}
                        alt={city.name}
                        fill
                        className="object-cover"
                    />
                </div>
                <div className="container mx-auto px-4 relative z-10">
                    <div className="max-w-4xl">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/20 backdrop-blur-sm rounded-full border border-secondary/30 mb-4">
                            <MapPin className="w-4 h-4 text-secondary" />
                            <span className="text-secondary font-medium text-sm">Medical Tourism Destination</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-4 leading-tight">
                            Medical Treatment in {city.name}
                        </h1>
                        <p className="text-xl md:text-2xl text-white/90 max-w-3xl font-body">
                            {city.tagline}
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
                            <h2 className="text-2xl md:text-3xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Why Choose {city.name}?</h2>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed mb-6 md:mb-8">
                                {city.description}
                            </p>
                            <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
                                {[
                                    'JCI and NABH accredited facilities',
                                    'Internationally trained specialists',
                                    'Advanced medical technology',
                                    'Cost-effective treatments',
                                    'English-speaking medical staff',
                                    'Comprehensive aftercare'
                                ].map((benefit, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                        <span className="text-sm md:text-base text-gray-700">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Key Specialties */}
                        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6 md:p-8 border border-primary/20">
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Key Medical Specialties</h3>
                            <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
                                {city.specialties.map((specialty: string, i: number) => (
                                    <div key={i} className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm">
                                        <Star className="w-5 h-5 text-secondary flex-shrink-0" />
                                        <span className="text-sm md:text-base font-semibold text-gray-900">{specialty}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Partner Hospitals */}
                        <div>
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Partner Hospitals in {city.name}</h3>
                            <div className="space-y-3 md:space-y-4">
                                {city.hospitals.map((hospital: any, i: number) => (
                                    <div key={i} className="bg-white rounded-xl p-5 md:p-6 border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-start gap-3">
                                                <Building2 className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                                                <div>
                                                    <h4 className="font-bold text-gray-900 text-base md:text-lg">{hospital.name}</h4>
                                                    <p className="text-xs md:text-sm text-gray-500 mt-1">{hospital.accreditation}</p>
                                                </div>
                                            </div>
                                            <ArrowRight className="w-5 h-5 text-primary flex-shrink-0" />
                                        </div>
                                        <p className="text-gray-600 text-sm">{hospital.specialties}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Travel & Climate */}
                        <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
                            <div className="bg-gray-50 rounded-xl p-5 md:p-6">
                                <div className="flex items-center gap-3 mb-3 md:mb-4">
                                    <Plane className="w-6 h-6 text-primary" />
                                    <h4 className="font-semibold text-gray-900 text-base md:text-lg">Connectivity</h4>
                                </div>
                                <p className="text-gray-600 text-sm md:text-base">{city.airport}</p>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-5 md:p-6">
                                <div className="flex items-center gap-3 mb-3 md:mb-4">
                                    <Cloud className="w-6 h-6 text-primary" />
                                    <h4 className="font-semibold text-gray-900 text-base md:text-lg">Climate</h4>
                                </div>
                                <p className="text-gray-600 text-sm md:text-base">{city.climate}</p>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-4 md:space-y-6">
                            {/* CTA Card */}
                            <div className="bg-gradient-to-br from-primary to-primary-dark text-white rounded-2xl p-6 md:p-8 shadow-xl">
                                <h3 className="text-lg md:text-xl font-heading font-bold mb-3 md:mb-4">Plan Your Treatment in {city.name}</h3>
                                <p className="text-white/90 mb-4 md:mb-6 text-sm md:text-base leading-relaxed">
                                    Get a comprehensive treatment plan including hospital selection, cost estimates, and travel assistance.
                                </p>
                                <Link
                                    href={`/get-treatment-plan?city=${slug}`}
                                    className="block w-full bg-secondary hover:bg-secondary/90 text-primary-dark font-bold py-3 md:py-4 rounded-xl text-center transition-all shadow-lg mb-3 text-sm md:text-base"
                                >
                                    Get Treatment Plan
                                </Link>
                                <Link
                                    href="/hospitals"
                                    className="block w-full bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold py-3 md:py-4 rounded-xl text-center border border-white/30 transition-all text-sm md:text-base"
                                >
                                    View All Hospitals
                                </Link>
                            </div>

                            {/* Quick Info */}
                            <div className="bg-gray-50 rounded-2xl p-5 md:p-6 border border-gray-100">
                                <h4 className="font-semibold text-gray-900 mb-3 md:mb-4 text-base md:text-lg">Quick Facts</h4>
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Hotel className="w-4 h-4 text-primary flex-shrink-0" />
                                        <span className="text-gray-600">Multiple accommodation options</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-primary flex-shrink-0" />
                                        <span className="text-gray-600">60-80% cost savings</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                                        <span className="text-gray-600">Easy visa process</span>
                                    </div>
                                </div>
                            </div>

                            {/* Contact */}
                            <div className="bg-white rounded-2xl p-5 md:p-6 border border-gray-200">
                                <h4 className="font-semibold text-gray-900 mb-3 md:mb-4 text-base md:text-lg">Need Help?</h4>
                                <p className="text-gray-600 text-sm mb-4">
                                    Speak with our destination coordinators for personalized guidance.
                                </p>
                                <a
                                    href="tel:+918660025993"
                                    className="block w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 rounded-xl text-center transition-all text-sm md:text-base"
                                >
                                    Call +91 8660025993
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
