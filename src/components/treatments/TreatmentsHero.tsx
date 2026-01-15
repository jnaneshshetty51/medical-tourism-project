import Image from 'next/image';
import { Search } from 'lucide-react';

const chips = [
    "Cardiac",
    "Cancer (Oncology)",
    "IVF & Fertility",
    "Cosmetic & Plastic Surgery",
    "Dental Implants",
    "Ayurveda & Wellness"
];

export function TreatmentsHero() {
    return (
        <section className="relative bg-gradient-to-br from-primary-dark via-primary to-primary-light text-white py-24 md:py-32 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/treatments/treatments_hero_bg.png"
                    alt="Medical Treatment in India"
                    fill
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/90 via-primary/85 to-primary-light/80"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-3xl">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-6 leading-tight">
                        Find the right treatment path in India
                    </h1>
                    <p className="text-xl md:text-2xl text-white/90 mb-10 max-w-2xl leading-relaxed font-body">
                        Start with your condition, speciality or body system. AstraVeda Global Care coordinates treatment planning, hospital options and logistics.
                    </p>

                    {/* Search Box */}
                    <div className="bg-white p-2 rounded-2xl shadow-2xl flex items-center max-w-2xl mb-8">
                        <Search className="w-6 h-6 text-gray-400 ml-4" />
                        <input
                            type="text"
                            placeholder="Search by treatment, condition or keyword (e.g., 'breast cancer', 'knee replacement')"
                            className="flex-grow px-4 py-4 text-gray-800 placeholder-gray-400 outline-none text-base md:text-lg font-body"
                        />
                        <button className="bg-secondary hover:bg-secondary/90 text-primary-dark px-6 md:px-8 py-4 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg whitespace-nowrap">
                            Search
                        </button>
                    </div>

                    {/* Chips */}
                    <div className="flex flex-wrap gap-3">
                        {chips.map((chip) => (
                            <button
                                key={chip}
                                className="px-4 py-2 rounded-full bg-white/10 border border-white/30 hover:bg-white/20 hover:border-white/50 text-white text-sm font-medium transition-all backdrop-blur-sm"
                            >
                                {chip}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
