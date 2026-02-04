import { DestinationsHero } from '@/components/destinations/DestinationsHero';
import { DestinationFilter } from '@/components/destinations/DestinationFilter';
import { FeaturedCities } from '@/components/destinations/FeaturedCities';
import { CityTreatmentMatrix } from '@/components/destinations/CityTreatmentMatrix';
import { CityTypeExplainer } from '@/components/destinations/CityTypeExplainer';
import { CitySpotlight } from '@/components/destinations/CitySpotlight';
import { HospitalsByCity } from '@/components/destinations/HospitalsByCity';
import { TravelConnectivity } from '@/components/destinations/TravelConnectivity';
import { ClimateRecovery } from '@/components/destinations/ClimateRecovery';
import { AccommodationOverview } from '@/components/destinations/AccommodationOverview';
import { CulturalComfort } from '@/components/destinations/CulturalComfort';
import { PatientStories } from '@/components/destinations/PatientStories';
import { DestinationsUnsure } from '@/components/destinations/DestinationsUnsure';
import { DestinationsFaq } from '@/components/destinations/DestinationsFaq';
import { DestinationsFinalCta } from '@/components/destinations/DestinationsFinalCta';

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Medical Tourism Destinations in India | Top Cities for Treatment',
    description: 'Discover the best cities for medical tourism in India including Bangalore, Delhi, and Mumbai. Combine world-class healthcare with travel and recovery.',
    keywords: 'medical tourism destinations India, healthcare cities India, medical travel Bangalore, Delhi medical tourism, Mumbai hospitals',
    openGraph: {
        title: 'Medical Tourism Destinations in India',
        description: 'Discover the best cities for medical tourism in India.',
        type: 'website',
    },
};

export default function DestinationsPage() {
    return (
        <main className="min-h-screen bg-white">
            <DestinationsHero />

            <div className="bg-white">
                <DestinationFilter />
            </div>

            <div className="bg-gray-50">
                <FeaturedCities />
            </div>

            <div className="bg-white">
                <CityTreatmentMatrix />
            </div>

            <div className="bg-primary/10">
                <CityTypeExplainer />
            </div>

            <div className="bg-white">
                <CitySpotlight />
            </div>

            <div className="bg-gray-50">
                <HospitalsByCity />
            </div>

            <div className="bg-white">
                <TravelConnectivity />
            </div>

            <div className="bg-primary/5">
                <ClimateRecovery />
            </div>

            <div className="bg-white">
                <AccommodationOverview />
            </div>

            <div className="bg-gray-50">
                <CulturalComfort />
            </div>

            <div className="bg-white">
                <PatientStories />
            </div>

            <div className="bg-gradient-to-br from-primary-dark to-primary text-white">
                <DestinationsUnsure />
            </div>

            <div className="bg-white">
                <DestinationsFaq />
            </div>

            <DestinationsFinalCta />
        </main>
    );
}
