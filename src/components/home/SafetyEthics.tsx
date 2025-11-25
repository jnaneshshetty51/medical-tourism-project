import { ShieldAlert, Stethoscope, HeartHandshake } from 'lucide-react';
import Link from 'next/link';

export function SafetyEthics() {
    return (
        <section className="py-16 bg-white border-t border-gray-100">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-amber-50 rounded-2xl p-8 border border-amber-100">
                    <div className="space-y-4 max-w-2xl">
                        <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                            <ShieldAlert className="w-6 h-6 text-amber-600" />
                            Safety, Ethics & Medical Responsibility
                        </h3>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-gray-700">
                                <Stethoscope className="w-5 h-5 text-amber-600 flex-shrink-0" />
                                <span>We are a medical facilitation service; we do not replace your treating doctors.</span>
                            </li>
                            <li className="flex gap-3 text-gray-700">
                                <HeartHandshake className="w-5 h-5 text-amber-600 flex-shrink-0" />
                                <span>All clinical decisions are taken by qualified specialists at partner hospitals.</span>
                            </li>
                        </ul>
                    </div>
                    <Link href="/about" className="btn bg-white text-amber-700 border border-amber-200 hover:bg-amber-50 whitespace-nowrap">
                        Read our safety statement →
                    </Link>
                </div>
            </div>
        </section>
    );
}
