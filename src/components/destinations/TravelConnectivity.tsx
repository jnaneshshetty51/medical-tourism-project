import { Plane, Clock, Map } from 'lucide-react';

export function TravelConnectivity() {
    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="flex flex-col lg:flex-row gap-12 items-center">
                    <div className="lg:w-1/2">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">Travel & connectivity for Karnataka treatment hubs</h2>

                        <div className="space-y-8">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                                    <Plane className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">Bangalore (BLR)</h3>
                                    <p className="text-gray-600 leading-relaxed">
                                        International airport with direct flights from GCC (Dubai, Doha, Abu Dhabi), Europe (London, Frankfurt, Paris), and Southeast Asia.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                                    <Plane className="w-6 h-6 text-cyan-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">Mangalore (IXE)</h3>
                                    <p className="text-gray-600 leading-relaxed">
                                        Regional international airport with direct connections to Gulf countries. Serves as the gateway for Udupi and Manipal (1 hour drive).
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mt-6">
                                <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-gray-400" />
                                    Approximate Flight Durations
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600">Dubai → Bangalore</span>
                                        <span className="font-medium text-gray-900">~3.5 - 4 hours</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600">London → Bangalore</span>
                                        <span className="font-medium text-gray-900">~9 - 10 hours</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600">Singapore → Bangalore</span>
                                        <span className="font-medium text-gray-900">~4.5 hours</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Illustration Placeholder */}
                    <div className="lg:w-1/2">
                        <div className="aspect-square bg-primary/10 rounded-3xl border border-primary/20 flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-[url('https://placehold.co/800x800/ecfdf5/10b981?text=Connectivity+Map')] bg-cover bg-center opacity-50 mix-blend-multiply"></div>
                            <div className="text-center p-8 relative z-10">
                                <Map className="w-16 h-16 text-secondary mx-auto mb-4" />
                                <p className="text-primary-dark font-medium">Map showing flight paths from GCC/EU to Karnataka</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
