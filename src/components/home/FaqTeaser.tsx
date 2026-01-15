'use client';

import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import Link from 'next/link';

const faqs = [
    {
        q: 'How does AstraVeda Global Care choose hospitals to work with?',
        a: 'We only partner with JCI or NABH accredited hospitals that meet our strict quality standards for international patient care.'
    },
    {
        q: 'Can I get a second opinion before deciding?',
        a: 'Yes, absolutely. We encourage it. We can facilitate a second opinion from another specialist within our network.'
    },
    {
        q: 'Is AstraVeda Global Care involved in my medical decisions?',
        a: 'No. We are facilitators. All medical decisions are made strictly between you and the treating doctor.'
    },
    {
        q: 'What happens if complications arise?',
        a: 'Our partner hospitals have comprehensive critical care facilities. We also have protocols in place to assist with extended stays or transfers if needed.'
    }
];

export function FaqTeaser() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4 max-w-3xl">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Common Questions</h2>
                    <p className="text-gray-600">Everything you need to know before you travel.</p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, idx) => (
                        <div key={idx} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <button
                                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                                className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                            >
                                <span className="font-semibold text-gray-900 pr-8">{faq.q}</span>
                                {openIndex === idx ? (
                                    <Minus className="w-5 h-5 text-primary flex-shrink-0" />
                                ) : (
                                    <Plus className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                )}
                            </button>
                            {openIndex === idx && (
                                <div className="px-6 pb-6 text-gray-600 animate-fadeIn">
                                    {faq.a}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-8 text-center">
                    <Link href="/faq" className="text-primary font-medium hover:underline">
                        See all FAQs →
                    </Link>
                </div>
            </div>
        </section>
    );
}
