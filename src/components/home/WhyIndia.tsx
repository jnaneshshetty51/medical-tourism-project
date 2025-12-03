import { TrendingDown, Award, Languages, Clock } from 'lucide-react';
import Image from 'next/image';

export function WhyIndia() {
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                Why international patients choose India for treatment
                            </h2>
                            <p className="text-lg text-gray-600">
                                India combines world-class medical expertise with cost-efficiency, making it a premier destination for complex procedures.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                                    <TrendingDown className="w-6 h-6 text-primary-dark" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Cost Advantage</h3>
                                    <p className="text-sm text-gray-600">Up to 60–80% lower costs compared to US/Europe.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                                    <Award className="w-6 h-6 text-primary-dark" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Global Standards</h3>
                                    <p className="text-sm text-gray-600">JCI & NABH accredited hospitals with experienced specialists.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                                    <Languages className="w-6 h-6 text-secondary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">No Language Barrier</h3>
                                    <p className="text-sm text-gray-600">English-speaking medical teams familiar with global protocols.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                                    <Clock className="w-6 h-6 text-secondary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Zero Wait Time</h3>
                                    <p className="text-sm text-gray-600">Immediate scheduling for surgeries and advanced procedures.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative rounded-3xl overflow-hidden shadow-xl">
                        <Image
                            src="/images/why_india_medical.png"
                            alt="Why choose India for medical treatment"
                            width={600}
                            height={400}
                            className="object-cover w-full h-full"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
