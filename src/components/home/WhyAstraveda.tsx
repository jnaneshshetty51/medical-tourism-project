import { Stethoscope, FileText, Plane, MapPin } from 'lucide-react';

const features = [
    {
        icon: Stethoscope,
        title: 'Medical-first coordination',
        desc: 'Our case managers and partner doctors review your reports before suggesting options.'
    },
    {
        icon: FileText,
        title: 'Transparent estimates',
        desc: 'Multi-hospital treatment plans with cost ranges and inclusions clearly explained.'
    },
    {
        icon: Plane,
        title: 'End-to-end logistics',
        desc: 'Visa support, airport pickup, hotel coordination and follow-up teleconsults.'
    },
    {
        icon: MapPin,
        title: 'Focused geographies',
        desc: 'We specialise in select centres of excellence across Karnataka and India.'
    }
];

export function WhyAstraVeda() {
    return (
        <section className="py-16 md:py-24 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                        Why choose AstraVeda Global Care?
                    </h2>
                    <p className="text-lg text-gray-600">
                        We are not just facilitators; we are your medical partners on ground.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100">
                            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                                <feature.icon className="w-7 h-7 text-primary" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                            <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
