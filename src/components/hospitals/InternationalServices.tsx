import { Plane, Languages, Utensils, FileText, UserCheck } from 'lucide-react';

const services = [
    { icon: UserCheck, text: "Dedicated international patient desk" },
    { icon: Plane, text: "Airport pickup & admission coordination" },
    { icon: Languages, text: "Translation support (where available)" },
    { icon: Utensils, text: "Special diets & attendant arrangements" },
    { icon: FileText, text: "Visa support letters & discharge summaries in English" }
];

export function InternationalServices() {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto">
                    <h2 className="text-2xl font-bold text-gray-900 mb-10 text-center">International patient services at our partner hospitals</h2>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                        {services.map((service, idx) => (
                            <div key={idx} className="flex flex-col items-center text-center p-4 rounded-xl bg-gray-50 border border-gray-100 hover:bg-primary/10 hover:border-primary/20 transition-colors group">
                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform">
                                    <service.icon className="w-6 h-6 text-primary" />
                                </div>
                                <p className="text-sm font-medium text-gray-700 group-hover:text-primary-dark">
                                    {service.text}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="text-center text-gray-500 text-sm mt-8">
                        Availability varies by hospital; your AstraVeda Global Care case manager will advise which centres match your needs.
                    </p>
                </div>
            </div>
        </section>
    );
}
