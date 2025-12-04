import Link from 'next/link';
import Image from 'next/image';
import { Check, Clock, DollarSign, MapPin, ArrowRight, Heart, Star } from 'lucide-react';
import { SocialProofWidget, ActivityFeed, TrustBadges } from '@/components/social-proof';

export default async function TreatmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    // In a real app, fetch data based on slug
    const title = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    return (
        <main className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-primary-dark to-primary text-white py-20 md:py-28">
                <div className="absolute inset-0 opacity-10">
                    <Image
                        src="/images/treatment-cardiac.png"
                        alt={title}
                        fill
                        className="object-cover"
                    />
                </div>
                <div className="container mx-auto px-4 relative z-10">
                    <div className="max-w-4xl">
                        <div className="inline-block px-4 py-2 bg-secondary/20 backdrop-blur-sm rounded-full border border-secondary/30 mb-4">
                            <span className="text-secondary font-medium text-sm">Medical Tourism</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-4 md:mb-6 leading-tight">
                            {title} in India
                        </h1>
                        <p className="text-xl md:text-2xl text-white/90 max-w-3xl font-body">
                            World-class {title.toLowerCase()} with internationally trained specialists at India's top accredited hospitals.
                        </p>
                    </div>
                </div>
            </section>

            {/* Social Proof Widget */}
            <div className="container mx-auto px-4 -mt-8 md:-mt-12 relative z-20">
                <SocialProofWidget 
                    resourceType="TREATMENT" 
                    resourceId={slug}
                />
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-16 md:py-20">
                <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
                    {/* Main Content Column */}
                    <div className="lg:col-span-2 space-y-10 md:space-y-12">
                        {/* Overview */}
                        <div>
                            <h2 className="text-2xl md:text-3xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Treatment Overview</h2>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed mb-6 md:mb-8">
                                India is a global hub for {title.toLowerCase()}, offering world-class expertise at a fraction of international costs.
                                Our network hospitals are equipped with the latest technology and staffed by internationally trained specialists.
                            </p>
                            <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
                                {[
                                    'JCI and NABH accredited hospitals',
                                    'Experienced doctors with international exposure',
                                    'No waiting period for surgeries',
                                    'Latest medical technology',
                                    'Comprehensive post-treatment care',
                                    'English-speaking medical staff'
                                ].map((benefit, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                        <span className="text-sm md:text-base text-gray-700">{benefit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Trust Badges */}
                        <TrustBadges 
                            resourceType="TREATMENT" 
                            resourceId={slug}
                            layout="horizontal"
                            showDescription={false}
                        />

                        {/* Cost Savings */}
                        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6 md:p-8 border border-primary/20">
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-3 md:mb-4 flex items-center gap-2">
                                <DollarSign className="w-6 h-6 text-secondary" />
                                Cost Savings
                            </h3>
                            <p className="text-base md:text-lg text-gray-700 mb-4 md:mb-6 leading-relaxed">
                                Save up to <span className="font-bold text-primary text-xl md:text-2xl">60-80%</span> compared to US/UK prices while receiving the same quality of care.
                            </p>
                            <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
                                <div className="bg-white rounded-xl p-5 md:p-6 shadow-sm">
                                    <div className="text-xs md:text-sm text-gray-500 mb-2">USA / UK Cost</div>
                                    <div className="text-2xl md:text-3xl font-bold text-gray-400">$45,000</div>
                                </div>
                                <div className="bg-white rounded-xl p-5 md:p-6 shadow-sm border-2 border-primary">
                                    <div className="text-xs md:text-sm text-gray-500 mb-2">India Cost</div>
                                    <div className="text-2xl md:text-3xl font-bold text-primary">$8,500</div>
                                    <div className="text-xs md:text-sm text-secondary font-semibold mt-2">Save $36,500</div>
                                </div>
                            </div>
                        </div>

                        {/* Common Procedures */}
                        <div>
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Common Procedures</h3>
                            <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
                                {['Advanced Procedure A', 'Minimally Invasive B', 'Robotic-Assisted C', 'Comprehensive D'].map((proc, i) => (
                                    <div key={i} className="bg-gray-50 rounded-xl p-5 md:p-6 border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-semibold text-gray-900 text-sm md:text-base">{proc}</h4>
                                            <ArrowRight className="w-5 h-5 text-primary flex-shrink-0" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Why Choose India */}
                        <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm">
                            <h3 className="text-xl md:text-2xl font-heading font-bold text-gray-900 mb-4 md:mb-6">Why Choose India for {title}?</h3>
                            <div className="space-y-4 md:space-y-5">
                                {[
                                    { icon: Heart, title: 'Experienced Specialists', desc: 'Surgeons with 15+ years experience and international training' },
                                    { icon: Star, title: 'World-Class Hospitals', desc: 'JCI accredited facilities with latest medical technology' },
                                    { icon: MapPin, title: 'Top Locations', desc: 'Premier hospitals in Bangalore, Mumbai, Delhi, and Chennai' }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-3 md:gap-4">
                                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                                            <item.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">{item.title}</h4>
                                            <p className="text-gray-600 text-xs md:text-sm leading-relaxed">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-4 md:space-y-6">
                            {/* Activity Feed */}
                            <ActivityFeed 
                                resourceType="TREATMENT" 
                                resourceId={slug}
                                limit={5}
                            />

                            {/* Quick Info Card */}
                            <div className="bg-gradient-to-br from-primary to-primary-dark text-white rounded-2xl p-6 md:p-8 shadow-xl">
                                <h3 className="text-lg md:text-xl font-heading font-bold mb-4 md:mb-6">Treatment Quick Info</h3>

                                <div className="space-y-4 mb-6 md:mb-8">
                                    <div>
                                        <div className="text-white/70 text-xs md:text-sm mb-1">Starting Cost</div>
                                        <div className="text-2xl md:text-3xl font-bold">$3,500</div>
                                        <div className="text-secondary text-xs md:text-sm font-semibold mt-1">Save up to 70%</div>
                                    </div>

                                    <div className="h-px bg-white/20"></div>

                                    <div className="flex items-center gap-3">
                                        <Clock className="w-5 h-5 text-white/70 flex-shrink-0" />
                                        <div>
                                            <div className="text-white/70 text-xs md:text-sm">Hospital Stay</div>
                                            <div className="font-semibold text-sm md:text-base">3-5 Days</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <MapPin className="w-5 h-5 text-white/70 flex-shrink-0" />
                                        <div>
                                            <div className="text-white/70 text-xs md:text-sm">Total Stay in India</div>
                                            <div className="font-semibold text-sm md:text-base">10-14 Days</div>
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    href="/get-treatment-plan"
                                    className="block w-full bg-secondary hover:bg-secondary/90 text-primary-dark font-bold py-3 md:py-4 rounded-xl text-center transition-all shadow-lg hover:shadow-xl mb-3 text-sm md:text-base"
                                >
                                    Get Free Quote
                                </Link>

                                <Link
                                    href="/hospitals"
                                    className="block w-full bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold py-3 md:py-4 rounded-xl text-center border border-white/30 transition-all text-sm md:text-base"
                                >
                                    View Hospitals
                                </Link>

                                <p className="text-white/70 text-xs text-center mt-3 md:mt-4">
                                    No charges for initial assessment.
                                </p>
                            </div>

                            {/* Contact Card */}
                            <div className="bg-gray-50 rounded-2xl p-5 md:p-6 border border-gray-100">
                                <h4 className="font-semibold text-gray-900 mb-3 md:mb-4 text-base md:text-lg">Need Help Deciding?</h4>
                                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                                    Speak with our medical coordinators for personalized guidance.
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
