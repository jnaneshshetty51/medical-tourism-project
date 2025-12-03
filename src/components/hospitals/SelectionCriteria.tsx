import { ShieldCheck, Activity, Building, Users } from 'lucide-react';

const criteria = [
    {
        icon: ShieldCheck,
        text: "Accreditation and clinical departments (NABH, JCI, etc.)"
    },
    {
        icon: Activity,
        text: "Volume and experience for our focus treatments"
    },
    {
        icon: Building,
        text: "Infrastructure, ICUs, diagnostics and post-op care"
    },
    {
        icon: Users,
        text: "Readiness to handle international patients and attendants"
    }
];

export function SelectionCriteria() {
    return (
        <section className="py-12 bg-gray-50 border-b border-gray-100">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-8">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">How AstraVeda Global Care selects hospitals to work with</h2>
                        <p className="text-sm text-gray-500">Not all hospitals in a city will appear here—only those we actively coordinate with.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {criteria.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                                <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                                    <item.icon className="w-5 h-5 text-primary" />
                                </div>
                                <p className="text-sm text-gray-700 font-medium leading-snug">
                                    {item.text}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
