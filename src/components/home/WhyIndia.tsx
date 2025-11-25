import { TrendingDown, Award, Languages, Clock } from 'lucide-react';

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
                                <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                                    <TrendingDown className="w-6 h-6 text-sky-700" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Cost Advantage</h3>
                                    <p className="text-sm text-gray-600">Up to 60–80% lower costs compared to US/Europe.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                    <Award className="w-6 h-6 text-blue-700" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Global Standards</h3>
                                    <p className="text-sm text-gray-600">JCI & NABH accredited hospitals with experienced specialists.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                                    <Languages className="w-6 h-6 text-purple-700" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">No Language Barrier</h3>
                                    <p className="text-sm text-gray-600">English-speaking medical teams familiar with global protocols.</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                                    <Clock className="w-6 h-6 text-amber-700" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Zero Wait Time</h3>
                                    <p className="text-sm text-gray-600">Immediate scheduling for surgeries and advanced procedures.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative bg-gray-100 rounded-3xl p-8 min-h-[400px] flex items-center justify-center">
                        {/* Placeholder for Comparison Graphic */}
                        <div className="text-center">
                            <div className="inline-block p-4 bg-white rounded-2xl shadow-lg mb-6">
                                <p className="text-sm text-gray-500 mb-2">Heart Bypass Cost</p>
                                <div className="flex items-end gap-4 h-32">
                                    <div className="w-16 bg-gray-200 rounded-t-lg h-full relative group">
                                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-400">$120k</span>
                                        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-medium text-gray-500">USA</span>
                                    </div>
                                    <div className="w-16 bg-sky-500 rounded-t-lg h-1/6 relative group">
                                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-sky-700">$7k</span>
                                        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-medium text-white">India</span>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-gray-500 italic">Illustrative cost comparison</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
