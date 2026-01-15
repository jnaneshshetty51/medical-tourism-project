'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
    {
        question: "Can I change my mind about the hospital after getting an estimate?",
        answer: "Yes, absolutely. The estimate is just a proposal. You are free to request options from other hospitals or change your mind before finalizing your travel."
    },
    {
        question: "Are all hospitals the same price for a given procedure?",
        answer: "No, prices vary based on room category, hospital tier, and specific technology used (e.g., robotic vs. laparoscopic). We provide transparent comparisons so you can choose what fits your budget."
    },
    {
        question: "Can AstraVeda Global Care arrange a second opinion at another hospital?",
        answer: "Yes. If you are unsatisfied with a diagnosis or treatment plan, we can quickly share your reports with a specialist at another partner hospital for a second opinion."
    },
    {
        question: "Do I pay the hospital directly or through AstraVeda Global Care?",
        answer: "You pay the hospital directly. AstraVeda Global Care does not collect treatment fees. We only charge a transparent service fee for our coordination and concierge services, which is separate from your medical bill."
    },
    {
        question: "Are these hospitals government-approved / accredited?",
        answer: "Yes, all our partner hospitals are accredited by NABH (National Accreditation Board for Hospitals) and many hold JCI (Joint Commission International) accreditation, ensuring global standards of safety."
    }
];

export function HospitalFaq() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-4 max-w-3xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Hospital & Booking FAQs</h2>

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
