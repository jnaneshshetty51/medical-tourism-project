import Image from 'next/image';
import Link from 'next/link';
import { Building2, CheckCircle2 } from 'lucide-react';

export function HospitalsHero() {
    return (
        <section className="relative bg-sky-950 text-white py-20 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/hospitals/hospitals_hero_bg.png"
                    alt="Modern Hospital Building"
                    fill
                    className="object-cover opacity-20"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-sky-950 via-sky-950/90 to-sky-900/80"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-900/50 border border-sky-800 text-sky-300 text-sm font-medium mb-6">
                        <Building2 className="w-4 h-4" />
                        <span>Our Partner Network</span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                        Accredited hospitals and centres we coordinate with
                    </h1>

                    <p className="text-lg md:text-xl text-sky-100 mb-8 leading-relaxed">
                        Astraveda works with select multi-speciality and superspeciality hospitals across Karnataka and India, focusing on clinical quality, infrastructure and international patient support.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                        <Link href="/get-treatment-plan" className="btn bg-white text-sky-900 hover:bg-sky-50 px-8 py-3.5 font-semibold shadow-lg text-center">
                            Get a treatment plan
                        </Link>
                        <a href="#hospital-filters" className="btn border border-sky-700 text-sky-100 hover:bg-sky-900 px-8 py-3.5 font-semibold text-center">
                            See hospitals by destination
                        </a>
                    </div>

                    <div className="mt-8 flex items-center gap-2 text-sm text-sky-400/80">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Hospital list updated regularly as partnerships grow</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
