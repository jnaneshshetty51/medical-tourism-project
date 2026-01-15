import Link from 'next/link';
import { HelpCircle } from 'lucide-react';

export function UnsureCta() {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto bg-amber-50 rounded-2xl p-8 md:p-12 border border-amber-100 flex flex-col md:flex-row items-center gap-8">
                    <div className="bg-amber-100 p-4 rounded-full">
                        <HelpCircle className="w-10 h-10 text-amber-600" />
                    </div>
                    <div className="flex-grow text-center md:text-left">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Not sure which treatment or speciality is right for your situation?</h3>
                        <p className="text-gray-600">Share your reports and our team will help you understand possible options in India.</p>
                    </div>
                    <div className="flex flex-col items-center gap-2 min-w-[200px]">
                        <Link href="/get-treatment-plan" className="btn btn-primary w-full">
                            Get a Free Treatment Plan
                        </Link>
                        <span className="text-xs text-gray-500 font-medium">No fees for initial assessment.</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
