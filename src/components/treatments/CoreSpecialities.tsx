import { Heart, Activity, Baby, Sparkles, Smile, Leaf, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const specialities = [
    {
        name: "Cardiac Surgery",
        desc: "Bypass, valves and complex heart procedures.",
        icon: Heart,
        bullets: ["High-volume centres in Bangalore", "Dedicated ICUs and rehab"],
        slug: "cardiac-surgery",
        image: "/images/treatments/speciality_cardiac.png"
    },
    {
        name: "Oncology (Cancer)",
        desc: "Advanced cancer care with precision medicine.",
        icon: Activity,
        bullets: ["Tumor board reviews", "PET-CT & CyberKnife available"],
        slug: "oncology",
        image: "/images/treatments/speciality_oncology.png"
    },
    {
        name: "IVF & Fertility",
        desc: "Comprehensive fertility solutions.",
        icon: Baby,
        bullets: ["High success rates", "Donor programs available"],
        slug: "ivf-fertility",
        image: "/images/treatments/speciality_ivf.png"
    },
    {
        name: "Cosmetic Surgery",
        desc: "Aesthetic enhancements and reconstruction.",
        icon: Sparkles,
        bullets: ["Board-certified surgeons", "Privacy focused"],
        slug: "cosmetic-surgery",
        image: "/images/treatments/speciality_cosmetic.png"
    },
    {
        name: "Dental Care",
        desc: "Implants, smile design and rehab.",
        icon: Smile,
        bullets: ["Immediate loading implants", "Digital smile design"],
        slug: "dental-care",
        image: "/images/treatments/speciality_dental.png"
    },
    {
        name: "Ayurveda & Wellness",
        desc: "Holistic healing and rejuvenation.",
        icon: Leaf,
        bullets: ["Authentic Kerala treatments", "Post-treatment recovery"],
        slug: "ayurveda",
        image: "/images/treatments/speciality_ayurveda.png"
    }
];

export function CoreSpecialities() {
    return (
        <section className="py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Core Specialities</h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        World-class medical care across key disciplines, delivered by India's leading hospitals and specialists.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {specialities.map((spec) => (
                        <div key={spec.slug} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col">
                            <div className="relative h-48 w-full bg-gray-100">
                                <Image
                                    src={spec.image}
                                    alt={spec.name}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-sm">
                                    <spec.icon className="w-5 h-5 text-primary-dark" />
                                </div>
                            </div>

                            <div className="p-6 flex flex-col flex-grow">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{spec.name}</h3>
                                <p className="text-gray-600 mb-6 text-sm">{spec.desc}</p>

                                <ul className="space-y-2 mb-6 flex-grow">
                                    {spec.bullets.map((bullet, idx) => (
                                        <li key={idx} className="flex items-center text-sm text-gray-500">
                                            <span className="w-1.5 h-1.5 bg-primary-light rounded-full mr-2 flex-shrink-0"></span>
                                            {bullet}
                                        </li>
                                    ))}
                                </ul>

                                <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-gray-50">
                                    <Link href={`/treatments/${spec.slug}`} className="text-primary-dark font-bold text-sm flex items-center justify-between hover:text-primary-dark transition-colors group/link">
                                        View treatments
                                        <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
