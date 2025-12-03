import { Languages, Utensils } from 'lucide-react';

export function CulturalComfort() {
    return (
        <section className="py-16 bg-white border-b border-gray-100">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Language, Food & Cultural Comfort</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex gap-5">
                            <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center flex-shrink-0">
                                <Languages className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Language Support</h3>
                                <ul className="space-y-2 text-gray-600 text-sm">
                                    <li className="flex items-start">
                                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                        Doctors and most hospital staff are fluent in English.
                                    </li>
                                    <li className="flex items-start">
                                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                        Translators for Arabic / other languages can be arranged in select cities.
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="flex gap-5">
                            <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center flex-shrink-0">
                                <Utensils className="w-6 h-6 text-rose-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Food & Diet</h3>
                                <ul className="space-y-2 text-gray-600 text-sm">
                                    <li className="flex items-start">
                                        <span className="w-1.5 h-1.5 bg-rose-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                        Hospitals can accommodate soft / dietary meals on request.
                                    </li>
                                    <li className="flex items-start">
                                        <span className="w-1.5 h-1.5 bg-rose-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                        Nearby restaurants offering vegetarian, halal and international cuisines.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <p className="text-center text-primary-dark font-medium mt-10 bg-primary/10 py-3 px-6 rounded-full inline-block mx-auto">
                        "Your comfort during recovery is part of the planning, not an afterthought."
                    </p>
                </div>
            </div>
        </section>
    );
}
