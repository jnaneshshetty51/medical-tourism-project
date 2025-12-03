import Link from 'next/link';
import { Scale, ArrowRight } from 'lucide-react';

export function CompareExplainer() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-shrink-0 p-6 bg-primary/10 rounded-full">
                        <Scale className="w-10 h-10 text-primary" />
                    </div>

                    <div className="flex-grow text-center md:text-left">
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">We help you compare hospitals, not just list them</h3>
                        <ul className="space-y-3 text-gray-600 mb-6">
                            <li className="flex items-start gap-2 justify-center md:justify-start">
                                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full mt-2 flex-shrink-0"></span>
                                Different hospitals can offer slightly different procedures, room types and budgets.
                            </li>
                            <li className="flex items-start gap-2 justify-center md:justify-start">
                                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full mt-2 flex-shrink-0"></span>
                                We share transparent estimates from multiple centres, so you can compare options.
                            </li>
                            <li className="flex items-start gap-2 justify-center md:justify-start">
                                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full mt-2 flex-shrink-0"></span>
                                Your choice can balance medical depth, comfort and travel convenience.
                            </li>
                        </ul>

                        <Link href="/get-treatment-plan" className="inline-flex items-center text-primary-dark font-bold hover:text-primary-dark transition-colors">
                            Start with a treatment plan, not a hospital <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
