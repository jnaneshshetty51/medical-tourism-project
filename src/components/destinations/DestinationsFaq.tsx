'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
    {
        question: "Will I be safe travelling to India for treatment?",
        answer: "Yes. The cities we operate in (Bangalore, Mangalore, Udupi, Mysuru) are among the safest in India, with excellent infrastructure and high safety standards for international visitors."
    },
    {
        question: "How far are the hospitals from the airport?",
        answer: "In Bangalore, most major hospitals are 45-60 mins from the airport. In Mangalore, it's about 20-30 mins. We arrange private airport transfers for all our patients."
    },
    {
        question: "Can my attendant stay with me at the hospital or in a nearby hotel?",
        answer: "Yes. Hospitals provide a couch for one attendant in private rooms. For additional family members, we can book hotels or serviced apartments within walking distance."
    },
    {
        question: "What if I need to change cities after arriving?",
        answer: "If a medical need arises to switch hospitals or cities, AstraVeda Global Care coordinates the entire transfer, including ambulance services (air/road) and admission at the new facility."
    },
    {
        question: "Can I combine treatment with a short holiday if my doctor approves?",
        answer: "Absolutely. Many patients choose Udupi or Mysuru specifically for this reason. Once your doctor clears you for travel, we can arrange short local sightseeing trips."
    }
];

export function DestinationsFaq() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-4 max-w-3xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Destination FAQs</h2>

                <div className="space-y-4">
                    {faqs.map((faq, idx) => (
                        <div key={idx} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <button
                                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                                className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                            >
                                <span className="font-semibold text-gray-900 text-lg">{faq.question}</span>
                                {openIndex === idx ? (
                                    <ChevronUp className="w-5 h-5 text-gray-400" />
                                ) : (
                                    <ChevronDown className="w-5 h-5 text-gray-400" />
                                )}
                            </button>
                            {openIndex === idx && (
                                <div className="px-6 pb-6 text-gray-600 leading-relaxed animate-fadeIn">
                                    {faq.answer}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
