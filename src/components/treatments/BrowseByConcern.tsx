import { Heart, Activity, Baby, Smile } from 'lucide-react';
import Link from 'next/link';

const concerns = [
    {
        title: "Life-saving & major conditions",
        desc: "Cardiac surgery, cancer care, organ-related surgeries",
        icon: Heart,
        tags: ["Cardiac Bypass (CABG)", "Valve Replacement", "Angioplasty"],
        color: "text-rose-600",
        bg: "bg-rose-50"
    },
    {
        title: "Mobility & pain",
        desc: "Knee / hip replacement, spine, orthopaedics",
        icon: Activity,
        tags: ["Knee Replacement", "Hip Replacement", "Spine Surgery"],
        color: "text-primary",
        bg: "bg-primary/10"
    },
    {
        title: "Motherhood & fertility",
        desc: "IVF, ICSI, fertility workups, high-risk pregnancies",
        icon: Baby,
        tags: ["IVF Cycle", "Egg Freezing", "ICSI"],
        color: "text-purple-600",
        bg: "bg-purple-50"
    },
    {
        title: "Smile, appearance & wellness",
        desc: "Dental implants, cosmetic surgery, Ayurveda recovery programs",
        icon: Smile,
        tags: ["Dental Implants", "Rhinoplasty", "Ayurveda Detox"],
        color: "text-amber-600",
        bg: "bg-amber-50"
    }
];

export function BrowseByConcern() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-semibold text-gray-900 mb-8">Browse by Concern</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {concerns.map((item) => (
                        <div key={item.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group cursor-pointer">
                            <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                <item.icon className={`w-6 h-6 ${item.color}`} />
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                            <p className="text-sm text-gray-500 mb-4 line-clamp-2">{item.desc}</p>
                            <div className="flex flex-wrap gap-2">
                                {item.tags.map(tag => (
                                    <span key={tag} className="text-xs px-2 py-1 bg-gray-50 text-gray-600 rounded-md border border-gray-100">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
