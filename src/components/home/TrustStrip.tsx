import { ShieldCheck, Award, Globe } from 'lucide-react';

export function TrustStrip() {
    return (
        <section className="bg-white border-b border-gray-200 py-6 shadow-sm relative z-10">
            <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-700">
                <div className="flex items-center gap-3 font-medium bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
                    <Globe className="w-4 h-4 text-primary" />
                    <span className="text-sky-900">Trusted by patients from Europe, GCC & North America.</span>
                </div>
                <div className="flex flex-wrap justify-center items-center gap-6 md:gap-8">
                    <div className="flex items-center gap-2 transition-transform hover:scale-105 duration-200">
                        <ShieldCheck className="w-5 h-5 text-primary-dark" />
                        <span className="font-semibold text-gray-900">NABH Accredited Partners</span>
                    </div>
                    <div className="flex items-center gap-2 transition-transform hover:scale-105 duration-200">
                        <Award className="w-5 h-5 text-amber-500" />
                        <span className="font-semibold text-gray-900">Multi-speciality Excellence</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
