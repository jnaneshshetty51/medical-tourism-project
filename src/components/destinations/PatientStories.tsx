import { Quote } from 'lucide-react';

const stories = [
    {
        name: "Ahmed",
        origin: "Dubai, UAE",
        city: "Bangalore",
        treatment: "Cardiac Surgery",
        text: "I chose Bangalore for the high volume of cardiac surgeries. The hospital was world-class, and the direct flight made it easy for my family to visit.",
        flag: "🇦🇪"
    },
    {
        name: "Sarah",
        origin: "Amsterdam, NL",
        city: "Udupi",
        treatment: "IVF + Recovery",
        text: "After my IVF procedure in Bangalore, I spent two weeks in Udupi for Ayurveda. The calm coastal vibe was exactly what I needed to de-stress.",
        flag: "🇳🇱"
    },
    {
        name: "John",
        origin: "London, UK",
        city: "Mysuru",
        treatment: "Knee Replacement",
        text: "Mysuru was perfect for my knee replacement recovery. It's cleaner and quieter than any big city I've been to, and the physiotherapy was excellent.",
        flag: "🇬🇧"
    }
];

export function PatientStories() {
    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-10 text-center">Patient Stories by City</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {stories.map((story) => (
                        <div key={story.name} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 relative">
                            <Quote className="absolute top-6 right-6 w-8 h-8 text-white/90" />

                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-2xl">{story.flag}</span>
                                <div>
                                    <h3 className="font-bold text-gray-900">{story.name}</h3>
                                    <p className="text-xs text-gray-500">{story.origin}</p>
                                </div>
                            </div>

                            <div className="mb-4">
                                <span className="text-xs font-semibold text-primary-dark bg-primary/10 px-2 py-1 rounded">
                                    {story.city} • {story.treatment}
                                </span>
                            </div>

                            <p className="text-gray-600 text-sm leading-relaxed italic">
                                "{story.text}"
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
