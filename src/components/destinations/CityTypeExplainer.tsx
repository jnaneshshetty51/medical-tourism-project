import { Building2, Palmtree, Landmark } from 'lucide-react';

const types = [
    {
        title: "Major Metro",
        example: "e.g., Bangalore",
        icon: Building2,
        color: "text-primary",
        bg: "bg-primary/10",
        desc: [
            "Largest choice of hospitals and specialists",
            "Ideal for complex cardiac, oncology and neurosurgery",
            "More traffic, busier environment"
        ]
    },
    {
        title: "Coastal & Recovery",
        example: "e.g., Udupi, Mangalore",
        icon: Palmtree,
        color: "text-cyan-600",
        bg: "bg-cyan-50",
        desc: [
            "Quieter towns with good hospitals and hotels",
            "Suitable for recovery and follow-up, especially with Ayurveda add-ons",
            "Relaxed pace of life"
        ]
    },
    {
        title: "Cultural / Heritage",
        example: "e.g., Mysuru",
        icon: Landmark,
        color: "text-amber-600",
        bg: "bg-amber-50",
        desc: [
            "Balanced environment with heritage, parks and calmer areas",
            "Good for planned surgeries and recovery stays",
            "Rich cultural experience"
        ]
    }
];

export function CityTypeExplainer() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-10 text-center">Choose your recovery environment</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {types.map((type) => (
                        <div key={type.title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className={`w-16 h-16 rounded-2xl ${type.bg} flex items-center justify-center mb-6`}>
                                <type.icon className={`w-8 h-8 ${type.color}`} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">{type.title}</h3>
                            <p className="text-sm text-gray-500 mb-6 font-medium">{type.example}</p>

                            <ul className="space-y-3">
                                {type.desc.map((item, idx) => (
                                    <li key={idx} className="flex items-start text-sm text-gray-600">
                                        <span className={`w-1.5 h-1.5 ${type.bg.replace('bg-', 'bg-') === 'bg-primary/10' ? 'bg-blue-400' : type.bg.replace('bg-', 'bg-') === 'bg-cyan-50' ? 'bg-cyan-400' : 'bg-amber-400'} rounded-full mt-1.5 mr-2 flex-shrink-0`}></span>
                                        {item}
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
