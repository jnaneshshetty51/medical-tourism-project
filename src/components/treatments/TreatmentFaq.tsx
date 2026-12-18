'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';

const faqs = [
    {
        question: "Can I get a second opinion on my reports?",
        answer: "Yes, absolutely. You can upload your medical reports securely, and we will facilitate a second opinion from top specialists in India at no initial cost to you."
    },
    {
        question: "How accurate are the cost estimates?",
        answer: "Our cost estimates are based on historical data and current hospital pricing. However, the final quote is provided by the hospital after a detailed review of your medical condition. The initial estimate is usually very close to the final package."
    },
    {
        question: "Can I choose between multiple hospitals?",
        answer: "Yes. We provide you with options from multiple NABH and JCI accredited hospitals. You can compare profiles, facilities, and costs before making a decision."
    },
    {
        question: "How long will I need to stay in India?",
        answer: "The duration depends on your procedure. We will provide a tentative timeline including hospital stay and post-discharge recovery time in your treatment plan."
    },
    {
        question: "Can AstraVeda Global Care help with rehabilitation and follow-up?",
        answer: "Yes, we coordinate post-operative care, rehabilitation sessions (if needed), and ensure you have a clear follow-up plan with your doctor after you return home."
    }
];

export function TreatmentFaq() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-4 max-w-3xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Frequently Asked Questions</h2>

                <div className="space-y-4">
                    {faqs.map((faq, idx) => (
                        <div key={idx} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <button
                                aria-expanded={openIndex === idx}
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

                <div className="text-center mt-10">
                    <Link href="/faq" className="text-primary-dark font-semibold hover:text-primary-dark transition-colors">
                        View full FAQs &rarr;
                    </Link>
                </div>
            </div>
        </section>
    );
}
