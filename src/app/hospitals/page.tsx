import { HospitalsHero } from '@/components/hospitals/HospitalsHero';
import { HospitalFilters } from '@/components/hospitals/HospitalFilters';
import { SelectionCriteria } from '@/components/hospitals/SelectionCriteria';
import { HospitalGrid } from '@/components/hospitals/HospitalGrid';
import { CityQuickLinks } from '@/components/hospitals/CityQuickLinks';
import { CityHospitalGroups } from '@/components/hospitals/CityHospitalGroups';
import { SuperspecialityShowcase } from '@/components/hospitals/SuperspecialityShowcase';
import { InternationalServices } from '@/components/hospitals/InternationalServices';
import { CompareExplainer } from '@/components/hospitals/CompareExplainer';
import { LocationSnapshot } from '@/components/hospitals/LocationSnapshot';
import { SafetyEscalation } from '@/components/hospitals/SafetyEscalation';
import { HospitalFaq } from '@/components/hospitals/HospitalFaq';
import { HospitalFinalCta } from '@/components/hospitals/HospitalFinalCta';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Top JCI & NABH Hospitals in India | Accredited Medical Centers',
    description: 'Find the best JCI and NABH accredited hospitals in India. Compare facilities, doctors, and treatment costs for your medical journey.',
    keywords: 'best hospitals India, JCI accredited hospitals India, NABH hospitals, top hospitals Bangalore, Delhi, Mumbai, medical tourism hospitals',
    openGraph: {
        title: 'Top Accredited Hospitals in India',
        description: 'Find the best JCI and NABH accredited hospitals in India.',
        type: 'website',
    },
};

export default function HospitalsPage() {
    return (
        <main className="min-h-screen bg-white">
            <HospitalsHero />
            <HospitalFilters />
            <SelectionCriteria />
            <HospitalGrid />
            <CityQuickLinks />
            <CityHospitalGroups />
            <SuperspecialityShowcase />
            <InternationalServices />
            <CompareExplainer />
            <LocationSnapshot />
            <SafetyEscalation />
            <HospitalFaq />
            <HospitalFinalCta />
        </main>
    );
}
