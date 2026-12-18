import { HeroSection } from '@/components/home/HeroSection';
import { TreatmentFinder } from '@/components/home/TreatmentFinder';
import { ProcessSteps } from '@/components/home/ProcessSteps';
import { FinalCta } from '@/components/home/FinalCta';
import Link from 'next/link';
import { FaqTeaser } from '@/components/home/FaqTeaser';

export const metadata = { title: 'Plan your treatment in India' };

export default function Home() {
    return (
        <>
            <HeroSection />
            <TreatmentFinder />
            <ProcessSteps />
            <section className="container mx-auto px-4 py-12">
                <h2 className="text-3xl font-semibold">Estimate travel and treatment costs</h2>
                <p className="my-4">Explore how your procedure, destination and length of stay affect an indicative budget.</p>
                <Link href="/cost-calculator" className="text-primary underline">Open the cost calculator</Link>
            </section>
            <FaqTeaser />
            <FinalCta />
        </>
    );
}
