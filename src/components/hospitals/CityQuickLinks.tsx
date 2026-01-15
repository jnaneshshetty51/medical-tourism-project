import { MapPin } from 'lucide-react';

const cities = [
    { name: "Bangalore", count: 6 },
    { name: "Mangalore", count: 3 },
    { name: "Udupi", count: 3 },
    { name: "Mysuru", count: 2 },
    { name: "Hubli-Dharwad", count: 1 }
];

export function CityQuickLinks() {
    return (
        <section className="py-8 bg-white border-b border-gray-100">
            <div className="container mx-auto px-4">
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <span className="text-sm font-medium text-gray-500">Quick jump to:</span>
                    {cities.map((city) => (
                        <a
                            key={city.name}
                            href={`#city-${city.name.toLowerCase().replace(/\s+/g, '-')}`}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 border border-gray-200 text-sm font-medium text-gray-700 hover:bg-primary/10 hover:border-sky-200 hover:text-primary-dark transition-colors"
                        >
                            <MapPin className="w-3.5 h-3.5" />
                            {city.name} <span className="text-gray-400 text-xs">({city.count})</span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
