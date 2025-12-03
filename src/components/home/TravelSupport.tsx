import { FileText, Plane, Hotel } from 'lucide-react';

const supports = [
    {
        icon: FileText,
        title: 'Medical Visa Guidance',
        desc: 'Country-specific checklists and invitation letters.'
    },
    {
        icon: Plane,
        title: 'Flights & Airport Pickup',
        desc: 'Trusted travel partners and 24×7 coordination on arrival.'
    },
    {
        icon: Hotel,
        title: 'Hotel & Attendant Stay',
        desc: 'Recovery-friendly hotel zones near hospitals.'
    }
];

export function TravelSupport() {
    return (
        <section className="py-16 md:py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Travel & Logistics Support</h2>
                    <p className="text-gray-600">We handle the headaches so you can focus on healing.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {supports.map((item, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-all">
                            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <item.icon className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                            <p className="text-gray-600">{item.desc}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <p className="text-sm text-gray-500 bg-white inline-block px-4 py-2 rounded-full border border-gray-200">
                        Our team coordinates with trusted partners and provides all necessary medical documents.
                    </p>
                </div>
            </div>
        </section>
    );
}
