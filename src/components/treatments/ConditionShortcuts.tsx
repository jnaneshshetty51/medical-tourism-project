const conditions = [
    { category: "Heart & Circulation", items: ["Heart Attack", "Blocked Arteries", "Valve Leakage", "Arrhythmia"] },
    { category: "Cancer", items: ["Breast Cancer", "Lung Cancer", "Colorectal Cancer", "Leukemia", "Prostate Cancer"] },
    { category: "Bones & Joints", items: ["Knee Arthritis", "Hip Pain", "Slipped Disc", "ACL Tear", "Scoliosis"] },
    { category: "Fertility", items: ["Unexplained Infertility", "PCOS", "Low Sperm Count", "Endometriosis"] },
    { category: "Dental", items: ["Missing Teeth", "Root Canal", "Crooked Teeth", "Gum Disease"] },
    { category: "Wellness", items: ["Chronic Pain", "Post-Covid Rehab", "Detox", "Stress & Burnout"] }
];

export function ConditionShortcuts() {
    return (
        <section className="py-16 bg-white border-b border-gray-100">
            <div className="container mx-auto px-4">
                <h2 className="text-2xl font-semibold text-gray-900 mb-8">Common conditions we frequently coordinate treatment for</h2>
                <div className="space-y-8">
                    {conditions.map((group) => (
                        <div key={group.category} className="flex flex-col md:flex-row md:items-start gap-4">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider w-40 pt-2">{group.category}</h3>
                            <div className="flex flex-wrap gap-3 flex-1">
                                {group.items.map((item) => (
                                    <button
                                        key={item}
                                        className="px-4 py-2 rounded-full bg-gray-50 hover:bg-primary/10 text-gray-700 hover:text-primary-dark border border-gray-200 hover:border-sky-200 transition-all text-sm font-medium"
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
