import { Check, Circle, Minus } from 'lucide-react';

const matrixData = [
    { city: "Bangalore", cardiac: "excellence", cancer: "excellence", ivf: "excellence", ortho: "excellence", cosmetic: "excellence", ayurveda: "available" },
    { city: "Udupi", cardiac: "available", cancer: "available", ivf: "available", ortho: "excellence", cosmetic: "available", ayurveda: "excellence" },
    { city: "Mangalore", cardiac: "excellence", cancer: "available", ivf: "available", ortho: "excellence", cosmetic: "available", ayurveda: "available" },
    { city: "Mysuru", cardiac: "available", cancer: "available", ivf: "available", ortho: "available", cosmetic: "available", ayurveda: "excellence" },
    { city: "Hubli", cardiac: "available", cancer: "available", ivf: "available", ortho: "available", cosmetic: "not-focus", ayurveda: "not-focus" },
];

const StatusIcon = ({ status }: { status: string }) => {
    if (status === "excellence") return <Check className="w-5 h-5 text-primary mx-auto" />;
    if (status === "available") return <Circle className="w-4 h-4 text-secondary mx-auto" />;
    return <Minus className="w-4 h-4 text-gray-200 mx-auto" />;
};

export function CityTreatmentMatrix() {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Best Cities by Treatment Area</h2>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[800px]">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="text-left p-4 font-semibold text-gray-600">City</th>
                                        <th className="text-center p-4 font-semibold text-gray-600">Cardiac</th>
                                        <th className="text-center p-4 font-semibold text-gray-600">Cancer</th>
                                        <th className="text-center p-4 font-semibold text-gray-600">IVF & Fertility</th>
                                        <th className="text-center p-4 font-semibold text-gray-600">Orthopaedics</th>
                                        <th className="text-center p-4 font-semibold text-gray-600">Cosmetic</th>
                                        <th className="text-center p-4 font-semibold text-gray-600">Ayurveda</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {matrixData.map((row) => (
                                        <tr key={row.city} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium text-gray-900">{row.city}</td>
                                            <td className="p-4"><StatusIcon status={row.cardiac} /></td>
                                            <td className="p-4"><StatusIcon status={row.cancer} /></td>
                                            <td className="p-4"><StatusIcon status={row.ivf} /></td>
                                            <td className="p-4"><StatusIcon status={row.ortho} /></td>
                                            <td className="p-4"><StatusIcon status={row.cosmetic} /></td>
                                            <td className="p-4"><StatusIcon status={row.ayurveda} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap justify-center gap-6 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-primary" /> <span>Centre of Excellence</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Circle className="w-3 h-3 text-secondary" /> <span>Available</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Minus className="w-3 h-3 text-gray-300" /> <span>Not a focus</span>
                            </div>
                        </div>
                    </div>

                    <p className="text-center text-gray-500 mt-6 text-sm">
                        If you're unsure, share your reports and we'll suggest the right city based on both medical and personal preferences.
                    </p>
                </div>
            </div>
        </section>
    );
}
