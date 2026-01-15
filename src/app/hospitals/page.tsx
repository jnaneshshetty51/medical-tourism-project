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
