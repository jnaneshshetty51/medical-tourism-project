import Image from 'next/image';
import Link from 'next/link';
import { Building2, CheckCircle2 } from 'lucide-react';

export function HospitalsHero() {
    return (
        <section className="relative bg-gradient-to-br from-primary-dark via-primary to-primary-light text-white py-24 md:py-32 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/hospitals/hospitals_hero_bg.png"
                    alt="Modern Hospital Building"
                    fill
                    className="object-cover opacity-10"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/95 via-primary/90 to-primary-light/85"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/30 backdrop-blur-sm text-white text-sm font-medium mb-6">
                        <Building2 className="w-4 h-4" />
                        <span>Our Partner Network</span>
                    </div>

                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-6 leading-tight">
                        Accredited hospitals and centres we coordinate with
                    </h1>

                    <p className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed font-body">
                        AstraVeda Global Care works with select multi-speciality and superspeciality hospitals across Karnataka and India, focusing on clinical quality, infrastructure and international patient support.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                        <Link href="/get-treatment-plan" className="btn bg-secondary hover:bg-secondary/90 text-primary-dark px-8 py-4 font-semibold shadow-lg text-center rounded-xl transition-all">
                            Get a treatment plan
                        </Link>
                        <a href="#hospital-filters" className="btn border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8 py-4 font-semibold text-center rounded-xl transition-all">
                            See hospitals by destination
                        </a>
                    </div>

                    <div className="mt-8 flex items-center gap-2 text-sm text-white/80">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Hospital list updated regularly as partnerships grow</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
