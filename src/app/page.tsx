import { HeroSection } from '@/components/home/HeroSection';
import { TrustStrip } from '@/components/home/TrustStrip';
import { TreatmentFinder } from '@/components/home/TreatmentFinder';
import { WhyIndia } from '@/components/home/WhyIndia';
import { WhyAstraVeda } from '@/components/home/WhyAstraveda';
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
import CostCalculator from '@/components/calculator/CostCalculator';

export default function Home() {
    return (
        <main className="min-h-screen">
            <HeroSection />
            <TrustStrip />
            <TreatmentFinder />
            <WhyIndia />
            <WhyAstraVeda />
            <Specialties />
            <Destinations />
            <FeaturedHospitals />
            <ProcessSteps />
            <CostComparison />
            
            {/* Interactive Cost Calculator */}
            <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">
                            Calculate Your Treatment Cost
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Get an instant estimate for your medical treatment in India. See how much you can save compared to US/UK prices.
                        </p>
                    </div>
                    <CostCalculator />
                </div>
            </section>
            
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
