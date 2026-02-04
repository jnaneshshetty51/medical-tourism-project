import { TreatmentsHero } from '@/components/treatments/TreatmentsHero';
import { BrowseByConcern } from '@/components/treatments/BrowseByConcern';
import { CoreSpecialities } from '@/components/treatments/CoreSpecialities';
import { SpecialityBlocks } from '@/components/treatments/SpecialityBlocks';
import { ConditionShortcuts } from '@/components/treatments/ConditionShortcuts';
import { TreatmentExpectations } from '@/components/treatments/TreatmentExpectations';
import { CostRanges } from '@/components/treatments/CostRanges';
import { DestinationMatrix } from '@/components/treatments/DestinationMatrix';
import { UnsureCta } from '@/components/treatments/UnsureCta';
import { TreatmentFaq } from '@/components/treatments/TreatmentFaq';
import { FinalTreatmentCta } from '@/components/treatments/FinalTreatmentCta';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Medical Treatments in India | Affordable Surgeries & Procedures',
    description: 'Explore a wide range of affordable medical treatments in India including Cardiology, Orthopedics, Oncology, and Cosmetic Surgery at JCI accredited hospitals.',
    keywords: 'medical treatments India, surgery cost India, cardiac surgery India, knee replacement India, IVF India',
    openGraph: {
        title: 'Medical Treatments in India | Affordable Surgeries',
        description: 'Explore world-class medical treatments in India at affordable prices.',
        type: 'website',
    },
};

export default function TreatmentsPage() {
    return (
        <main className="min-h-screen bg-white">
            <TreatmentsHero />

            <div className="bg-white">
                <BrowseByConcern />
            </div>

            <div className="bg-gray-50">
                <CoreSpecialities />
            </div>

            <div className="bg-white">
                <SpecialityBlocks />
            </div>

            <div className="bg-primary/10">
                <ConditionShortcuts />
            </div>

            <div className="bg-white">
                <TreatmentExpectations />
            </div>

            <div className="bg-gray-50">
                <CostRanges />
            </div>

            <div className="bg-white">
                <DestinationMatrix />
            </div>

            <div className="bg-gradient-to-br from-primary-dark to-primary text-white">
                <UnsureCta />
            </div>

            <div className="bg-white">
                <TreatmentFaq />
            </div>

            <FinalTreatmentCta />
        </main>
    );
}
