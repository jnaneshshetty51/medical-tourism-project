import Link from 'next/link';

const specialityBlocks = [
    {
        title: "Cardiac Surgery",
        desc: "Comprehensive heart care ranging from minimally invasive procedures to complex transplants.",
        procedures: [
            { name: "Coronary Artery Bypass (CABG)", price: "$4,500" },
            { name: "Valve Replacement / Repair", price: "$5,500" },
            { name: "Angioplasty / Stenting", price: "$3,500" },
            { name: "Paediatric Cardiac Surgery", price: "$6,000" },
            { name: "Heart Transplant", price: "$45,000" },
            { name: "Pacemaker Implantation", price: "$4,000" }
        ],
        slug: "cardiac-surgery"
    },
    {
        title: "Oncology (Cancer)",
        desc: "Advanced cancer treatment using the latest technology and multi-disciplinary tumor boards.",
        procedures: [
            { name: "Breast Cancer Surgery", price: "$4,000" },
            { name: "Chemotherapy (per cycle)", price: "$600" },
            { name: "Radiation Therapy (IMRT)", price: "$3,500" },
            { name: "PET-CT Scan", price: "$250" },
            { name: "Immunotherapy", price: "Varies" },
            { name: "Bone Marrow Transplant", price: "$25,000" }
        ],
        slug: "oncology"
    },
    {
        title: "IVF & Fertility",
        desc: "Helping couples achieve their dream of parenthood with advanced reproductive technologies.",
        procedures: [
            { name: "IVF Cycle", price: "$3,500" },
            { name: "ICSI", price: "$4,000" },
            { name: "IUI", price: "$500" },
            { name: "Egg Freezing", price: "$2,500" },
            { name: "Donor Egg IVF", price: "$5,500" },
            { name: "Male Infertility Treatment", price: "$1,500" }
        ],
        slug: "ivf-fertility"
    },
    {
        title: "Cosmetic Surgery",
        desc: "Enhance your appearance with world-class cosmetic and reconstructive procedures.",
        procedures: [
            { name: "Rhinoplasty", price: "$2,500" },
            { name: "Liposuction", price: "$2,000" },
            { name: "Tummy Tuck", price: "$3,500" },
            { name: "Breast Augmentation", price: "$3,000" },
            { name: "Hair Transplant", price: "$1,500" },
            { name: "Facelift", price: "$4,000" }
        ],
        slug: "cosmetic-surgery"
    },
    {
        title: "Dental Care",
        desc: "Complete dental solutions from implants to full mouth rehabilitation.",
        procedures: [
            { name: "Dental Implants (Single)", price: "$400" },
            { name: "All-on-4 Implants", price: "$4,000" },
            { name: "Full Mouth Rehab", price: "$6,000" },
            { name: "Veneers (per tooth)", price: "$250" },
            { name: "Root Canal Treatment", price: "$100" },
            { name: "Teeth Whitening", price: "$150" }
        ],
        slug: "dental-care"
    },
    {
        title: "Ayurveda & Wellness",
        desc: "Traditional healing combined with modern comfort for chronic conditions and rejuvenation.",
        procedures: [
            { name: "Panchakarma Detox (7 days)", price: "$800" },
            { name: "Rejuvenation Therapy", price: "$1,000" },
            { name: "Stress Management", price: "$900" },
            { name: "Weight Management", price: "$1,200" },
            { name: "Post-Chemo Recovery", price: "$1,500" },
            { name: "Arthritis Management", price: "$1,000" }
        ],
        slug: "ayurveda"
    }
];

export function SpecialityBlocks() {
    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {specialityBlocks.map((block) => (
                        <div key={block.slug} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                            <div className="mb-6">
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">{block.title}</h3>
                                <p className="text-gray-600">{block.desc}</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {block.procedures.map((proc) => (
                                    <Link
                                        key={proc.name}
                                        href={`/treatments/${block.slug}`}
                                        className="flex flex-col p-3 rounded-xl bg-gray-50 hover:bg-primary/10 border border-transparent hover:border-primary/20 transition-all group"
                                    >
                                        <span className="font-medium text-gray-900 group-hover:text-primary-dark text-sm mb-1">{proc.name}</span>
                                        <span className="text-xs text-gray-500">From: {proc.price} (indicative)</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
