import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

export function DestinationsFinalCta() {
    return (
        <section className="py-24 bg-primary-dark text-white text-center">
            <div className="container mx-auto px-4 max-w-4xl">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">We'll help you choose the right city, not just the cheapest option.</h2>
                <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
                    Tell us about your condition and preferences. We'll suggest suitable cities, hospitals and an indicative budget.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link href="/get-treatment-plan" className="btn bg-white text-primary-dark hover:bg-primary/10 px-8 py-4 text-lg shadow-xl w-full sm:w-auto">
                        Get a Free Treatment Plan
                    </Link>
                    <a href="https://wa.me/1234567890" target="_blank" rel="noopener noreferrer" className="btn border-2 border-primary-dark text-white hover:bg-primary-dark px-8 py-4 text-lg w-full sm:w-auto flex items-center justify-center gap-2">
                        <MessageCircle className="w-5 h-5" />
                        Talk to us on WhatsApp
                    </a>
                </div>
            </div>
        </section>
    );
}
