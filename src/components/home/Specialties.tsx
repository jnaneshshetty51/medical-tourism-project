import Link from 'next/link';
import { Heart, Activity, Baby, Sparkles, Smile, Brain } from 'lucide-react';

const specialties = [
    {
        icon: Heart,
        title: 'Cardiac Surgery',
        line: 'Bypass, valves and complex cardiac care.',
        bullets: ['High-volume centres for CABG', 'Dedicated cardiac ICUs'],
        slug: 'cardiac-surgery'
    },
    {
        icon: Activity,
        title: 'Oncology (Cancer)',
        line: 'Comprehensive cancer care and radiation.',
        bullets: ['Advanced PET-CT & CyberKnife', 'Tumor board reviews'],
        slug: 'oncology'
    },
    {
        icon: Baby,
        title: 'IVF & Fertility',
        line: 'Advanced reproductive technologies.',
        bullets: ['High success rates', 'Donor programs available'],
        slug: 'ivf-fertility'
    },
    {
        icon: Sparkles,
        title: 'Cosmetic Surgery',
        line: 'Aesthetic and reconstructive procedures.',
        bullets: ['Board-certified surgeons', 'Privacy focused'],
        slug: 'cosmetic-surgery'
    },
    {
        icon: Smile,
        title: 'Dental Care',
        line: 'Implants and full-mouth rehabilitation.',
        bullets: ['Immediate loading implants', 'Digital smile design'],
        slug: 'dental-care'
    },
    {
        icon: Brain,
        title: 'Neurology',
        line: 'Brain and spine surgery excellence.',
        bullets: ['Minimally invasive spine', 'Stroke rehabilitation'],
        slug: 'neurology'
    }
];

export function Specialties() {
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Core Specialties</h2>
                        <p className="text-gray-600">Expert care in complex medical fields.</p>
                    </div>
                    <Link href="/treatments" className="text-primary font-semibold hover:text-primary-dark hidden md:block">
                        View all treatments →
                    </Link>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {specialties.map((spec) => (
                        <div key={spec.slug} className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-lg transition-shadow group">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary transition-colors">
                                    <spec.icon className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{spec.title}</h3>
                            <p className="text-gray-600 mb-4 text-sm">{spec.line}</p>
                            <ul className="space-y-2 mb-6">
                                {spec.bullets.map((bullet, idx) => (
                                    <li key={idx} className="text-sm text-gray-500 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-sky-400 rounded-full" />
                                        {bullet}
                                    </li>
                                ))}
                            </ul>
                            <Link href={`/treatments/${spec.slug}`} className="text-primary font-medium text-sm hover:underline">
                                View details →
                            </Link>
                        </div>
                    ))}
                </div>

                <div className="mt-8 text-center md:hidden">
                    <Link href="/treatments" className="btn btn-outline w-full">
                        View all treatments
                    </Link>
                </div>
            </div>
        </section>
    );
}
