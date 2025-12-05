import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

export function FinalCta() {
    return (
        <section className="py-20 bg-sky-950 text-white text-center">
            <div className="container mx-auto px-4 max-w-4xl">
                <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to discuss your case confidentially?</h2>
                <p className="text-xl text-sky-200 mb-10 max-w-2xl mx-auto">
                    Share your reports securely and receive a personalised treatment plan from AstraVeda Global Care.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <Link href="/get-treatment-plan" className="btn bg-primary-light hover:bg-sky-400 text-white border-none shadow-xl shadow-sky-900/50 px-8 py-4 text-lg w-full sm:w-auto rounded-xl font-semibold transition-all hover:-translate-y-1">
                        Get a Free Treatment Plan
                    </Link>
                    <a href="https://wa.me/your-number" target="_blank" rel="noopener noreferrer" className="btn bg-white/10 hover:bg-white/20 text-white border border-sky-800 w-full sm:w-auto px-8 py-4 text-lg rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:-translate-y-1 backdrop-blur-sm">
                        <MessageCircle className="w-5 h-5" />
                        WhatsApp our team
                    </a>
                </div>

                <p className="mt-8 text-sm text-sky-200/80">
                    No charges for initial assessment. All information is treated confidentially.
                </p>
            </div>
        </section>
    );
}
