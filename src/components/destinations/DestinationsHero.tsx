import Image from 'next/image';
import Link from 'next/link';
import { MapPin } from 'lucide-react';

export function DestinationsHero() {
    return (
        <section className="relative bg-gradient-to-br from-primary-dark via-primary to-primary-light text-white py-24 md:py-32 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/destinations/destinations_hero_bg.png"
                    alt="Medical Tourism Destinations in India"
                    fill
                    className="object-cover opacity-10"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/95 via-primary/90 to-primary-light/85"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-12">
                    <div className="lg:w-1/2">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/30 backdrop-blur-sm text-white text-sm font-medium mb-6">
                            <MapPin className="w-4 h-4" />
                            <span>Medical Tourism Destinations</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-6 leading-tight">
                            Find the right city in India for your treatment
                        </h1>
                        <p className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed max-w-xl font-body">
                            Different cities offer different strengths—high-volume cardiac centres, quiet coastal recovery, or integrated Ayurveda and wellness. AstraVeda Global Care helps you choose what suits your condition and comfort.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="/get-treatment-plan?step=destination" className="btn bg-secondary hover:bg-secondary/90 text-primary-dark px-8 py-4 font-semibold shadow-lg text-center rounded-xl transition-all">
                                Help me choose a destination
                            </Link>
                            <a href="#featured-cities" className="btn border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8 py-4 font-semibold text-center rounded-xl transition-all">
                                View cities below
                            </a>
                        </div>
                    </div>

                    {/* Map Image */}
                    <div className="lg:w-1/2 relative">
                        <div className="aspect-square md:aspect-video lg:aspect-square bg-white/5 rounded-3xl border border-white/20 flex items-center justify-center relative overflow-hidden backdrop-blur-sm">
                            <Image
                                src="/images/destinations/destinations_map_karnataka.png"
                                alt="Karnataka Healthcare Hubs Map"
                                fill
                                className="object-contain p-8"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
