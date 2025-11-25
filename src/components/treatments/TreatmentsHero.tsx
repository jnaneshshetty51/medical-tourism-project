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
        <section className="relative bg-sky-950 text-white py-20 overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/treatments/treatments_hero_bg.png"
                    alt="Medical Treatment in India"
                    fill
                    className="object-cover opacity-20"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-r from-sky-950 via-sky-950/90 to-sky-900/80"></div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-3xl">
                    <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                        Find the right treatment path in India
                    </h1>
                    <p className="text-lg md:text-xl text-sky-100 mb-10 max-w-2xl leading-relaxed">
                        Start with your condition, speciality or body system. Astraveda coordinates treatment planning, hospital options and logistics.
                    </p>

                    {/* Search Box */}
                    <div className="bg-white p-2 rounded-2xl shadow-xl flex items-center max-w-2xl mb-8">
                        <Search className="w-6 h-6 text-gray-400 ml-4" />
                        <input
                            type="text"
                            placeholder="Search by treatment, condition or keyword (e.g., 'breast cancer', 'knee replacement')"
                            className="flex-grow px-4 py-3 text-gray-800 placeholder-gray-400 outline-none text-lg"
                        />
                        <button className="bg-sky-700 hover:bg-sky-800 text-white px-8 py-3 rounded-xl font-semibold transition-colors">
                            Search
                        </button>
                    </div>

                    {/* Chips */}
                    <div className="flex flex-wrap gap-3">
                        {chips.map((chip) => (
                            <button
                                key={chip}
                                className="px-4 py-2 rounded-full bg-sky-900/50 border border-sky-800 hover:bg-sky-800 hover:border-sky-700 text-sky-100 text-sm font-medium transition-all"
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
