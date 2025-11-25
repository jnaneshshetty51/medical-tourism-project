import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const costs = [
    { procedure: "CABG (Bypass Surgery)", range: "$8,000 – $15,000" },
    { procedure: "Knee Replacement", range: "$7,000 – $12,000" },
    { procedure: "IVF (per cycle)", range: "$3,000 – $6,000" },
    { procedure: "All-on-4 Implants", range: "$4,000 – $8,000" },
    { procedure: "Hip Replacement", range: "$7,500 – $13,000" },
    { procedure: "Rhinoplasty", range: "$2,500 – $4,500" }
];

export function CostRanges() {
    return (
        <section className="py-16 bg-sky-900 text-white">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto bg-sky-800 rounded-3xl p-8 md:p-12 shadow-2xl border border-sky-700">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div>
                            <h2 className="text-2xl md:text-3xl font-bold mb-6">Indicative Cost Ranges</h2>
                            <div className="space-y-4">
                                {costs.map((item) => (
                                    <div key={item.procedure} className="flex justify-between items-center border-b border-sky-700 pb-3 last:border-0">
                                        <span className="font-medium text-sky-100">{item.procedure}</span>
                                        <span className="font-bold text-white">{item.range}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col justify-center space-y-6">
                            <div className="bg-sky-900/50 p-6 rounded-2xl border border-sky-700">
                                <h3 className="text-lg font-semibold mb-3 text-sky-100">Important Note</h3>
                                <p className="text-sky-200/80 text-sm leading-relaxed mb-4">
                                    Ranges vary by hospital, city, room category and clinical complexity. Final estimate is always shared after doctors review your reports.
                                </p>
                                <Link href="/get-treatment-plan" className="inline-flex items-center text-white font-semibold hover:text-sky-200 transition-colors">
                                    Get a personalised estimate <ArrowRight className="w-4 h-4 ml-2" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
