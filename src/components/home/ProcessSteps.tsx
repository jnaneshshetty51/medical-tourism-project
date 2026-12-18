import { Upload, FileSearch, FileCheck, Plane, UserCheck } from 'lucide-react';

const steps = [
    {
        icon: Upload,
        title: 'Share your case',
        desc: 'Secure upload of reports & preferences.'
    },
    {
        icon: FileSearch,
        title: 'Medical review',
        desc: 'Case manager + doctor review.'
    },
    {
        icon: FileCheck,
        title: 'Treatment plan',
        desc: 'Multi-hospital options with cost ranges.'
    },
    {
        icon: Plane,
        title: 'Travel & treatment',
        desc: 'Visa support, admission, surgery.'
    },
    {
        icon: UserCheck,
        title: 'Follow-up',
        desc: 'Discharge summary & teleconsults.'
    }
];

export function ProcessSteps() {
    return (
        <section id="how-it-works" className="py-16 md:py-24 bg-sky-900 text-white overflow-hidden">
            <div className="container mx-auto px-4">
                <div className="mb-16 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">How AstraVeda Global Care Works</h2>
                    <p className="text-sky-200 text-lg">Your journey from inquiry to recovery, simplified.</p>
                </div>

                <div className="relative">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-sky-800" />

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-8 relative z-10">
                        {steps.map((step, idx) => (
                            <div key={idx} className="flex flex-col items-center text-center group">
                                <div className="w-24 h-24 bg-sky-800 rounded-full flex items-center justify-center mb-6 border-4 border-sky-900 group-hover:border-primary-light transition-colors relative z-10">
                                    <step.icon className="w-10 h-10 text-primary/20" />
                                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary-light rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                                        {idx + 1}
                                    </div>
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                                <p className="text-sky-200/80 text-sm px-2">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
