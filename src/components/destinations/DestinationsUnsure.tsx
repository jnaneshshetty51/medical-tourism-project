import Link from 'next/link';
import { HelpCircle } from 'lucide-react';

export function DestinationsUnsure() {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto bg-primary/10 rounded-2xl p-8 md:p-12 border border-primary/20 flex flex-col md:flex-row items-center gap-8">
                    <div className="bg-primary/20 p-4 rounded-full">
                        <HelpCircle className="w-10 h-10 text-primary" />
                    </div>
                    <div className="flex-grow text-center md:text-left">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Not sure which city suits your case and comfort?</h3>
                        <p className="text-gray-600">Share your reports, budget range and any preferences (like 'close to airport' or 'coastal & quiet'). An AstraVeda Global Care case manager will suggest suitable cities and hospitals.</p>
                    </div>
                    <div className="flex flex-col items-center gap-2 min-w-[200px]">
                        <Link href="/get-treatment-plan?focus=destination" className="btn btn-primary w-full">
                            Help me choose
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
