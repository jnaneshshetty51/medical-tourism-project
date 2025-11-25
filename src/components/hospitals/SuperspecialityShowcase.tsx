import { Heart, Brain, Baby } from 'lucide-react';

const showcases = [
    {
        title: "For complex cardiac & vascular surgeries",
        icon: Heart,
        color: "text-rose-600",
        bg: "bg-rose-50",
        hospitals: [
            "Global Heart & Cancer Institute, Bangalore",
            "Narayana Health City, Bangalore",
            "KMC Hospital, Mangalore"
        ]
    },
    {
        title: "For advanced oncology & transplant care",
        icon: Brain,
        color: "text-purple-600",
        bg: "bg-purple-50",
        hospitals: [
            "Manipal Hospital, Bangalore",
            "HCG Cancer Centre, Bangalore",
            "Apollo BGS, Mysuru"
        ]
    },
    {
        title: "For IVF, fertility & women's health",
        icon: Baby,
        color: "text-pink-600",
        bg: "bg-pink-50",
        hospitals: [
            "Milann Fertility Centre, Bangalore",
            "Kasturba Hospital, Udupi",
            "Cloudnine Hospital, Bangalore"
        ]
    }
];

export function SuperspecialityShowcase() {
    return (
        <section className="py-16 bg-slate-50">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-10 text-center">Centres of Excellence by Speciality</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {showcases.map((item) => (
                        <div key={item.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center mb-4`}>
                                <item.icon className={`w-6 h-6 ${item.color}`} />
                            </div>
                            <h3 className="font-bold text-gray-900 text-lg mb-4 leading-tight">
                                {item.title}
                            </h3>
                            <ul className="space-y-3">
                                {item.hospitals.map((hospital, idx) => (
                                    <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                                        <span className={`w-1.5 h-1.5 ${item.bg.replace('bg-', 'bg-').replace('50', '400')} rounded-full mt-1.5 flex-shrink-0`}></span>
                                        {hospital}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
