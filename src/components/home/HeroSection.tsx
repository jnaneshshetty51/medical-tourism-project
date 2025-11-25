import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export function HeroSection() {
    return (
        <section className="relative bg-gradient-to-br from-sky-900 to-sky-800 text-white pt-32 pb-20 overflow-hidden">
            <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center relative z-10">
                <div className="space-y-6 animate-fadeIn">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                        World-class medical treatment in India, <span className="text-sky-300">coordinated end-to-end.</span>
                    </h1>
                    <p className="text-lg md:text-xl text-sky-100 max-w-lg">
                        Astraveda connects international patients with accredited hospitals across India, with transparent treatment plans, visa support, and dedicated case managers.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Link href="/get-treatment-plan" className="btn bg-sky-500 hover:bg-sky-400 text-white border-none shadow-lg shadow-sky-900/20">
                            Get a Free Treatment Plan
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link href="/treatments" className="btn bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm">
                            Explore Treatments
                        </Link>
                    </div>
                    <p className="text-sm text-sky-200/80 pt-2">
                        No charges for initial assessment and treatment planning.
                    </p>
                </div>
                <div className="relative hidden md:block animate-slideUp">
                    <div className="relative z-10 bg-white/5 backdrop-blur-md rounded-2xl p-2 border border-white/10 shadow-2xl">
                        <div className="aspect-[4/3] relative rounded-xl overflow-hidden">
                            <Image
                                src="/images/hero_medical_team.png"
                                alt="Medical Team"
                                fill
                                className="object-cover"
                                priority
                            />
                        </div>
                        <div className="absolute -bottom-6 -left-6 bg-white text-sky-900 p-4 rounded-xl shadow-xl border border-sky-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 font-bold">
                                    98%
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Patient Satisfaction</p>
                                    <p className="font-bold">Based on 500+ cases</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Decorative elements */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-sky-500/20 blur-[100px] rounded-full -z-10"></div>
                </div>
            </div>
        </section>
    );
}
