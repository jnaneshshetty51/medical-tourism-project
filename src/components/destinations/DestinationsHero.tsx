import Image from 'next/image';
import Link from 'next/link';
import { MapPin } from 'lucide-react';

export function DestinationsHero() {
    return (
        <section className="relative bg-sky-950 text-white py-24 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/destinations/destinations_hero_bg.png"
                    alt="Medical Tourism Destinations in India"
                    fill
                    className="object-cover opacity-20"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-sky-950 via-sky-950/90 to-sky-900/80"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-12">
                    <div className="lg:w-1/2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-900/50 border border-sky-800 text-sky-300 text-sm font-medium mb-6">
                            <MapPin className="w-4 h-4" />
                            <span>Medical Tourism Destinations</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                            Find the right city in India for your treatment
                        </h1>
                        <p className="text-lg md:text-xl text-sky-100 mb-8 leading-relaxed max-w-xl">
                            Different cities offer different strengths—high-volume cardiac centres, quiet coastal recovery, or integrated Ayurveda and wellness. Astraveda helps you choose what suits your condition and comfort.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="/get-treatment-plan?step=destination" className="btn bg-white text-sky-900 hover:bg-sky-50 px-8 py-3.5 font-semibold shadow-lg text-center">
                                Help me choose a destination
                            </Link>
                            <a href="#featured-cities" className="btn border border-sky-700 text-sky-100 hover:bg-sky-900 px-8 py-3.5 font-semibold text-center">
                                View cities below
                            </a>
                        </div>
                    </div>

                    {/* Map Image */}
                    <div className="lg:w-1/2 relative">
                        <div className="aspect-square md:aspect-video lg:aspect-square bg-sky-900/10 rounded-3xl border border-sky-800/30 flex items-center justify-center relative overflow-hidden backdrop-blur-sm">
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
