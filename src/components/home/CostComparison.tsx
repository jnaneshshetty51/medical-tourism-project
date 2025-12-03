export function CostComparison() {
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Transparent Cost Savings</h2>
                        <p className="text-gray-600">
                            Quality healthcare shouldn't break the bank. Compare typical costs below.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        <th className="p-6 font-semibold text-gray-900">Procedure</th>
                                        <th className="p-6 font-semibold text-gray-500">Typical Cost (US/UK)</th>
                                        <th className="p-6 font-semibold text-gray-500">Typical Cost (GCC)</th>
                                        <th className="p-6 font-bold text-primary-dark bg-primary/10">Via AstraVeda Global Care (India)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    <tr>
                                        <td className="p-6 font-medium text-gray-900">Heart Bypass (CABG)</td>
                                        <td className="p-6 text-gray-500">$120,000+</td>
                                        <td className="p-6 text-gray-500">$25,000</td>
                                        <td className="p-6 font-bold text-primary-dark bg-primary/10/50">$6,000 – $8,500</td>
                                    </tr>
                                    <tr>
                                        <td className="p-6 font-medium text-gray-900">Knee Replacement</td>
                                        <td className="p-6 text-gray-500">$35,000</td>
                                        <td className="p-6 text-gray-500">$20,000</td>
                                        <td className="p-6 font-bold text-primary-dark bg-primary/10/50">$8,000 – $12,000</td>
                                    </tr>
                                    <tr>
                                        <td className="p-6 font-medium text-gray-900">IVF Cycle</td>
                                        <td className="p-6 text-gray-500">$15,000</td>
                                        <td className="p-6 text-gray-500">$8,000</td>
                                        <td className="p-6 font-bold text-primary-dark bg-primary/10/50">$3,500 – $5,000</td>
                                    </tr>
                                    <tr>
                                        <td className="p-6 font-medium text-gray-900">Dental Implants (Full)</td>
                                        <td className="p-6 text-gray-500">$40,000</td>
                                        <td className="p-6 text-gray-500">$18,000</td>
                                        <td className="p-6 font-bold text-primary-dark bg-primary/10/50">$8,000 – $10,000</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div className="p-6 bg-gray-50 border-t border-gray-200 text-sm text-gray-500 text-center">
                            Figures are indicative only and vary by hospital, city and clinical complexity. Your AstraVeda Global Care case manager will share a personalised estimate after reviewing your reports.
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
