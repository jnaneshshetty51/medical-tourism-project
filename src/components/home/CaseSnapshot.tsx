import { CheckCircle2 } from 'lucide-react';
import Image from 'next/image';

export function CaseSnapshot() {
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto bg-gray-50 rounded-3xl p-8 md:p-12 border border-gray-100">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 text-sky-800 rounded-full text-sm font-medium mb-6">
                                <CheckCircle2 className="w-4 h-4" />
                                Case Study
                            </div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-6">From Inquiry to Recovery: John's Journey</h2>
                            <p className="text-gray-600 mb-8 leading-relaxed">
                                John needed a complex knee revision surgery. Within 48 hours of contacting us, he had a treatment plan from a top orthopedic surgeon in Bangalore.
                            </p>

                            <div className="space-y-6 relative pl-8 border-l-2 border-sky-200">
                                <div className="relative">
                                    <span className="absolute -left-[39px] top-0 w-5 h-5 rounded-full bg-primary-light border-4 border-white shadow-sm" />
                                    <h4 className="font-bold text-gray-900">Day 0</h4>
                                    <p className="text-sm text-gray-600">Reports received from Amsterdam.</p>
                                </div>
                                <div className="relative">
                                    <span className="absolute -left-[39px] top-0 w-5 h-5 rounded-full bg-primary-light border-4 border-white shadow-sm" />
                                    <h4 className="font-bold text-gray-900">Day 2</h4>
                                    <p className="text-sm text-gray-600">Video consult with surgeon confirmed plan.</p>
                                </div>
                                <div className="relative">
                                    <span className="absolute -left-[39px] top-0 w-5 h-5 rounded-full bg-primary-light border-4 border-white shadow-sm" />
                                    <h4 className="font-bold text-gray-900">Day 10</h4>
                                    <p className="text-sm text-gray-600">Arrival in Bangalore, airport pickup & admission.</p>
                                </div>
                                <div className="relative">
                                    <span className="absolute -left-[39px] top-0 w-5 h-5 rounded-full bg-primary-light border-4 border-white shadow-sm" />
                                    <h4 className="font-bold text-gray-900">Day 25</h4>
                                    <p className="text-sm text-gray-600">Discharged and flew back home.</p>
                                </div>
                            </div>
                        </div>

                        <div className="relative h-full min-h-[400px] bg-gray-200 rounded-2xl overflow-hidden">
                            <Image
                                src="/images/hero_medical_team.png"
                                alt="Patient Recovery"
                                fill
                                className="object-cover"
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-8 text-white">
                                <p className="font-medium text-lg">"I felt supported every step of the way."</p>
                                <p className="text-sm opacity-80 mt-1">- John D., Netherlands</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
