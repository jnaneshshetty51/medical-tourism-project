import { HospitalCard } from './HospitalCard';

const hospitals = [
    {
        name: "Global Heart & Cancer Institute",
        city: "Bangalore",
        badges: ["NABH", "JCI"],
        highlights: [
            "Tertiary care centre for cardiac and oncology",
            "Dedicated international patient desk",
            "Advanced ICUs and Cath labs"
        ],
        tags: ["Cardiac", "Oncology", "Transplants"],
        slug: "global-heart-cancer-institute",
        image: "/images/hospitals/hospital_exterior_glass.png"
    },
    {
        name: "Coastal Multispeciality Hospital",
        city: "Mangalore",
        badges: ["NABH"],
        highlights: [
            "Leading trauma and orthopaedic centre",
            "Excellent post-op recovery facilities",
            "Close to international airport"
        ],
        tags: ["Ortho", "Trauma", "General Surgery"],
        slug: "coastal-multispeciality",
        image: "/images/hospitals/hospital_garden_exterior.png"
    },
    {
        name: "Manipal Hospital",
        city: "Bangalore",
        badges: ["NABH", "AstraVeda Global Care Partner"],
        highlights: [
            "Comprehensive multi-speciality care",
            "Robotic surgery available",
            "Full range of diagnostics"
        ],
        tags: ["Multi-speciality", "Robotic Surgery", "Neuro"],
        slug: "manipal-hospital-bangalore",
        image: "/images/hospitals/hospital_lobby_wood.png"
    },
    {
        name: "Kasturba Hospital",
        city: "Udupi",
        badges: ["NABH", "University Hospital"],
        highlights: [
            "Integrated with university medical research",
            "Affordable high-quality care",
            "Ayurveda wing available"
        ],
        tags: ["General", "Ayurveda", "Dental"],
        slug: "kasturba-hospital-udupi",
        image: "/images/hospitals/hospital_reception.png"
    },
    {
        name: "Apollo BGS Hospitals",
        city: "Mysuru",
        badges: ["NABH"],
        highlights: [
            "Heart and lung transplant centre",
            "Quiet environment for recovery",
            "Advanced emergency care"
        ],
        tags: ["Transplants", "Cardiac", "Emergency"],
        slug: "apollo-bgs-mysuru",
        image: "/images/hospitals/hospital_suite_room.png"
    },
    {
        name: "SDM College of Medical Sciences",
        city: "Hubli-Dharwad",
        badges: ["NABH"],
        highlights: [
            "Major referral centre for North Karnataka",
            "Cost-effective complex surgeries",
            "Modern infrastructure"
        ],
        tags: ["General Surgery", "Ortho", "Neuro"],
        slug: "sdm-hubli",
        image: "/images/hospitals/hospital_tech_or.png"
    }
];

export function HospitalGrid() {
    return (
        <section className="py-16 bg-slate-50">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {hospitals.map((hospital) => (
                        <HospitalCard key={hospital.slug} {...hospital} />
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <button className="btn border border-gray-300 text-gray-600 hover:bg-white hover:text-primary-dark px-8 py-3 rounded-xl font-medium transition-colors">
                        Load more hospitals
                    </button>
                </div>
            </div>
        </section>
    );
}
