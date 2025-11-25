import { Check } from 'lucide-react';
import Link from 'next/link';

const destinations = [
    { city: "Bangalore", cardiac: true, oncology: true, ivf: true, cosmetic: true, dental: true, ayurveda: false },
    { city: "Mumbai", cardiac: true, oncology: true, ivf: true, cosmetic: true, dental: true, ayurveda: false },
    { city: "Delhi (NCR)", cardiac: true, oncology: true, ivf: true, cosmetic: true, dental: true, ayurveda: false },
    { city: "Chennai", cardiac: true, oncology: true, ivf: true, cosmetic: false, dental: true, ayurveda: false },
    { city: "Kerala (Kochi)", cardiac: true, oncology: false, ivf: true, cosmetic: false, dental: true, ayurveda: true },
    { city: "Goa", cardiac: false, oncology: false, ivf: false, cosmetic: true, dental: true, ayurveda: true },
];

export function DestinationMatrix() {
    return (
        <section className="py-20 bg-white">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Treatments by Destination</h2>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px] border-collapse">
                        <thead>
                            <tr>
                                <th className="text-left p-4 border-b-2 border-gray-100 text-gray-500 font-semibold">City</th>
                                <th className="text-center p-4 border-b-2 border-gray-100 text-gray-500 font-semibold">Cardiac</th>
                                <th className="text-center p-4 border-b-2 border-gray-100 text-gray-500 font-semibold">Oncology</th>
                                <th className="text-center p-4 border-b-2 border-gray-100 text-gray-500 font-semibold">IVF</th>
                                <th className="text-center p-4 border-b-2 border-gray-100 text-gray-500 font-semibold">Cosmetic</th>
                                <th className="text-center p-4 border-b-2 border-gray-100 text-gray-500 font-semibold">Dental</th>
                                <th className="text-center p-4 border-b-2 border-gray-100 text-gray-500 font-semibold">Ayurveda</th>
                            </tr>
                        </thead>
                        <tbody>
                            {destinations.map((row) => (
                                <tr key={row.city} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 border-b border-gray-100 font-medium text-gray-900">{row.city}</td>
                                    <td className="p-4 border-b border-gray-100 text-center">
                                        {row.cardiac && <Check className="w-5 h-5 text-sky-600 mx-auto" />}
                                    </td>
                                    <td className="p-4 border-b border-gray-100 text-center">
                                        {row.oncology && <Check className="w-5 h-5 text-sky-600 mx-auto" />}
                                    </td>
                                    <td className="p-4 border-b border-gray-100 text-center">
                                        {row.ivf && <Check className="w-5 h-5 text-sky-600 mx-auto" />}
                                    </td>
                                    <td className="p-4 border-b border-gray-100 text-center">
                                        {row.cosmetic && <Check className="w-5 h-5 text-sky-600 mx-auto" />}
                                    </td>
                                    <td className="p-4 border-b border-gray-100 text-center">
                                        {row.dental && <Check className="w-5 h-5 text-sky-600 mx-auto" />}
                                    </td>
                                    <td className="p-4 border-b border-gray-100 text-center">
                                        {row.ayurveda && <Check className="w-5 h-5 text-sky-600 mx-auto" />}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
