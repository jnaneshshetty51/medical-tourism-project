export const specialityBlocks = [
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

export const conditions = [
    { category: "Heart & Circulation", items: ["Heart Attack", "Blocked Arteries", "Valve Leakage", "Arrhythmia"] },
    { category: "Cancer", items: ["Breast Cancer", "Lung Cancer", "Colorectal Cancer", "Leukemia", "Prostate Cancer"] },
    { category: "Bones & Joints", items: ["Knee Arthritis", "Hip Pain", "Slipped Disc", "ACL Tear", "Scoliosis"] },
    { category: "Fertility", items: ["Unexplained Infertility", "PCOS", "Low Sperm Count", "Endometriosis"] },
    { category: "Dental", items: ["Missing Teeth", "Root Canal", "Crooked Teeth", "Gum Disease"] },
    { category: "Wellness", items: ["Chronic Pain", "Post-Covid Rehab", "Detox", "Stress & Burnout"] }
];
