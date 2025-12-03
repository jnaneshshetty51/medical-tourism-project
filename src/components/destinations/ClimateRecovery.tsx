import { Sun, CloudRain, Wind, Calendar } from 'lucide-react';

export function ClimateRecovery() {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-10 text-center">Climate & Recovery Comfort</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                        <div className="flex items-center gap-3 mb-4">
                            <Sun className="w-6 h-6 text-orange-500" />
                            <h3 className="font-bold text-gray-900">Bangalore</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                            Moderate climate most of the year (20-28°C). Good for patients who prefer milder temperatures and want to avoid extreme heat or humidity.
                        </p>
                        <div className="text-xs font-medium text-orange-700 bg-orange-100 inline-block px-2 py-1 rounded">
                            Best for: Cardiac & Neuro recovery
                        </div>
                    </div>

                    <div className="bg-cyan-50 rounded-2xl p-6 border border-cyan-100">
                        <div className="flex items-center gap-3 mb-4">
                            <Wind className="w-6 h-6 text-cyan-500" />
                            <h3 className="font-bold text-gray-900">Udupi / Mangalore</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                            Coastal, humid, warm (25-32°C). Many patients find the sea breeze and quieter localities soothing post-surgery, especially for joint recovery.
                        </p>
                        <div className="text-xs font-medium text-cyan-700 bg-secondary/20 inline-block px-2 py-1 rounded">
                            Best for: Ortho & Ayurveda
                        </div>
                    </div>

                    <div className="bg-primary/10 rounded-2xl p-6 border border-primary/20">
                        <div className="flex items-center gap-3 mb-4">
                            <CloudRain className="w-6 h-6 text-primary-light" />
                            <h3 className="font-bold text-gray-900">Mysuru</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                            Pleasant, greener, and quieter than metros. The air quality is excellent, making it ideal for long-term recovery and respiratory health.
                        </p>
                        <div className="text-xs font-medium text-primary-dark bg-primary/20 inline-block px-2 py-1 rounded">
                            Best for: Wellness & Geriatric
                        </div>
                    </div>
                </div>

                <div className="mt-8 bg-gray-50 rounded-xl p-4 flex items-start gap-3 border border-gray-200 max-w-3xl mx-auto">
                    <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-600">
                        <span className="font-semibold text-gray-900">Season Note:</span> We recommend planning surgeries away from peak summer (April-May) and heavy monsoon (July-August) where possible. Your case manager will advise based on your condition.
                    </p>
                </div>
            </div>
        </section>
    );
}
