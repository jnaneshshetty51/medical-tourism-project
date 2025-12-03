import { Hotel, Home, Waves, Accessibility } from 'lucide-react';

const options = [
    {
        title: "Hospital-adjacent hotels",
        desc: "3★–4★ options within 10–15 minutes of major hospitals.",
        icon: Hotel,
        color: "text-primary",
        bg: "bg-primary/10"
    },
    {
        title: "Serviced apartments",
        desc: "Suitable for longer stays and families in metro cities like Bangalore.",
        icon: Home,
        color: "text-primary",
        bg: "bg-primary/10"
    },
    {
        title: "Coastal stays",
        desc: "Quiet neighbourhoods near hospitals with basic amenities in Udupi/Mangalore.",
        icon: Waves,
        color: "text-cyan-600",
        bg: "bg-cyan-50"
    },
    {
        title: "Special needs",
        desc: "Ground-floor rooms, wheelchair access, special diets can be coordinated.",
        icon: Accessibility,
        color: "text-purple-600",
        bg: "bg-purple-50"
    }
];

export function AccommodationOverview() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-10 text-center">Accommodation & Neighbourhood Overview</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {options.map((opt) => (
                        <div key={opt.title} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className={`w-12 h-12 rounded-xl ${opt.bg} flex items-center justify-center mb-4`}>
                                <opt.icon className={`w-6 h-6 ${opt.color}`} />
                            </div>
                            <h3 className="font-bold text-gray-900 mb-2">{opt.title}</h3>
                            <p className="text-sm text-gray-600">{opt.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
