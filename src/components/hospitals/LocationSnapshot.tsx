import Image from 'next/image';
import { Map } from 'lucide-react';

export function LocationSnapshot() {
    return (
        <section className="py-16 bg-white border-b border-gray-100">
            <div className="container mx-auto px-4">
                <div className="flex flex-col lg:flex-row items-center gap-12">
                    <div className="lg:w-1/2 relative">
                        <div className="aspect-video bg-primary/10 rounded-3xl border border-primary/20 flex items-center justify-center relative overflow-hidden">
                            <Image
                                src="/images/hospitals/karnataka_medical_map.png"
                                alt="Map of Partner Hospitals in Karnataka"
                                fill
                                className="object-contain p-4"
                            />
                            <div className="text-center p-8 relative z-10">
                                <Map className="w-12 h-12 text-secondary mx-auto mb-4" />
                                <p className="text-primary-dark font-medium">Map of Partner Hospitals in Karnataka</p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:w-1/2">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Strategically located for access & care</h2>
                        <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                            Most of our partner hospitals are clustered around major hubs like Bangalore, Udupi, Mangalore and Mysuru. This ensures good access to airports, comfortable accommodation, and seamless follow-up care.
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <span className="block text-2xl font-bold text-primary-dark mb-1">6+</span>
                                <span className="text-sm text-gray-600">Hospitals in Bangalore</span>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <span className="block text-2xl font-bold text-primary-dark mb-1">3+</span>
                                <span className="text-sm text-gray-600">Hospitals in Coastal Region</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
