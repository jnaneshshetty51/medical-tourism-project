import { HeroSection } from '@/components/home/HeroSection';
import { TrustStrip } from '@/components/home/TrustStrip';
import { TreatmentFinder } from '@/components/home/TreatmentFinder';
import { WhyIndia } from '@/components/home/WhyIndia';
import { WhyAstraveda } from '@/components/home/WhyAstraveda';
import { Specialties } from '@/components/home/Specialties';
import { Destinations } from '@/components/home/Destinations';
import { FeaturedHospitals } from '@/components/home/FeaturedHospitals';
import { ProcessSteps } from '@/components/home/ProcessSteps';
import { CostComparison } from '@/components/home/CostComparison';
import { Testimonials } from '@/components/home/Testimonials';
import { CaseSnapshot } from '@/components/home/CaseSnapshot';
import { SafetyEthics } from '@/components/home/SafetyEthics';
import { TravelSupport } from '@/components/home/TravelSupport';
import { BlogPreview } from '@/components/home/BlogPreview';
import { FaqTeaser } from '@/components/home/FaqTeaser';
import { FinalCta } from '@/components/home/FinalCta';

export default function Home() {
    return (
        <main className="min-h-screen">
            <HeroSection />
            <TrustStrip />
            <TreatmentFinder />
            <WhyIndia />
            <WhyAstraveda />
            <Specialties />
            <Destinations />
            <FeaturedHospitals />
            <ProcessSteps />
            <CostComparison />
            <Testimonials />
            <CaseSnapshot />
            <SafetyEthics />
            <TravelSupport />
            <BlogPreview />
            <FaqTeaser />
            <FinalCta />
        </main>
    );
}
