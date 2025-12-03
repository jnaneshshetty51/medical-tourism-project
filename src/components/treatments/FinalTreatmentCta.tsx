import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

export function FinalTreatmentCta() {
    return (
        <section className="py-24 bg-primary-dark text-white text-center">
            <div className="container mx-auto px-4 max-w-4xl">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">Start with your diagnosis, not a package.</h2>
                <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
                    Upload your reports securely and we'll share a treatment plan with estimated budgets from multiple hospitals.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link href="/get-treatment-plan" className="btn bg-white text-primary-dark hover:bg-primary/10 px-8 py-4 text-lg shadow-xl w-full sm:w-auto">
                        Get a Treatment Plan
                    </Link>
                    <a href="https://wa.me/1234567890" target="_blank" rel="noopener noreferrer" className="btn border-2 border-primary-light text-white hover:bg-primary-dark px-8 py-4 text-lg w-full sm:w-auto flex items-center justify-center gap-2">
                        <MessageCircle className="w-5 h-5" />
                        Speak with our team
                    </a>
                </div>
            </div>
        </section>
    );
}
