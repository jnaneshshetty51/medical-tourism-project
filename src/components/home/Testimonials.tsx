import { Quote } from 'lucide-react';

const testimonials = [
    {
        name: 'Sarah J.',
        country: 'UK',
        treatment: 'Cardiac Surgery',
        quote: 'My cardiac bypass was scheduled within 10 days of my reports being reviewed. The hospital team and AstraVeda Global Care were in sync throughout.',
        initials: 'SJ'
    },
    {
        name: 'Ahmed K.',
        country: 'UAE',
        treatment: 'Dental Rehab',
        quote: 'Saved over 60% compared to Dubai, and the quality of dental work in Bangalore was exceptional. The case manager handled everything.',
        initials: 'AK'
    },
    {
        name: 'Maria G.',
        country: 'Kenya',
        treatment: 'Oncology',
        quote: 'Finding the right cancer specialist was overwhelming until I found AstraVeda Global Care. They gave me 3 clear options with costs upfront.',
        initials: 'MG'
    }
];

export function Testimonials() {
    return (
        <section className="py-16 md:py-24 bg-sky-900 text-white">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Patient Stories</h2>
                    <p className="text-sky-200">Real experiences from people who trusted us with their care.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {testimonials.map((t, i) => (
                        <div key={i} className="bg-sky-800/50 p-8 rounded-2xl border border-primary-dark relative">
                            <Quote className="absolute top-6 right-6 w-8 h-8 text-primary opacity-50" />
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-sky-200 text-sky-900 rounded-full flex items-center justify-center font-bold text-lg">
                                    {t.initials}
                                </div>
                                <div>
                                    <h4 className="font-bold">{t.name}</h4>
                                    <p className="text-sky-300 text-sm">{t.country} • {t.treatment}</p>
                                </div>
                            </div>
                            <p className="text-primary/20 italic leading-relaxed">"{t.quote}"</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
