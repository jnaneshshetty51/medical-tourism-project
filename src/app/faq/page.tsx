import Link from 'next/link';
import { HelpCircle, FileText, CreditCard, Plane } from 'lucide-react';

export default function FAQPage() {
    return (
        <>
            <div className="section" style={{ background: 'var(--color-gray-50)', textAlign: 'center', padding: '6rem 0' }}>
                <div className="container">
                    <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Frequently Asked Questions</h1>
                    <p style={{ fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto', color: 'var(--color-gray-500)', lineHeight: '1.6' }}>
                        Find answers to common questions about medical tourism, treatments, and our process.
                    </p>
                </div>
            </div>

            <div className="container section">
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>

                    {/* Section 1: General */}
                    <div style={{ marginBottom: '4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><HelpCircle size={32} /></div>
                            <h2 style={{ fontSize: '2rem', color: 'var(--color-gray-900)' }}>General Questions</h2>
                        </div>

                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    What is AstraVeda Global Care?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    AstraVeda Global Care is a medical tourism facilitator that connects international patients with top-tier, accredited hospitals in India. We manage the entire process, from initial consultation to travel logistics and post-treatment care.
                                </p>
                            </details>

                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    Is it safe to travel to India for medical treatment?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    Yes. We only partner with JCI and NABH accredited hospitals that adhere to strict international safety and hygiene protocols. Additionally, our team provides on-ground support to ensure your safety and comfort throughout your stay.
                                </p>
                            </details>
                        </div>
                    </div>

                    {/* Section 2: Medical & Treatment */}
                    <div style={{ marginBottom: '4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><FileText size={32} /></div>
                            <h2 style={{ fontSize: '2rem', color: 'var(--color-gray-900)' }}>Medical & Treatment</h2>
                        </div>

                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    How do I get a treatment plan?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    You can start by filling out our <Link href="/get-treatment-plan" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>Get a Free Treatment Plan</Link> form. You'll need to upload your recent medical reports. Our medical team will review them and provide a detailed plan and cost estimate within 24-48 hours.
                                </p>
                            </details>

                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    Can I speak to the doctor before traveling?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    Absolutely. We arrange video consultations with the treating specialist so you can discuss your condition, treatment options, and ask any questions before making a decision.
                                </p>
                            </details>
                        </div>
                    </div>

                    {/* Section 3: Travel & Visa */}
                    <div style={{ marginBottom: '4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><Plane size={32} /></div>
                            <h2 style={{ fontSize: '2rem', color: 'var(--color-gray-900)' }}>Travel & Visa</h2>
                        </div>

                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    Do I need a medical visa?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    Yes, international patients usually require a Medical Visa (M Visa). We provide an official invitation letter from the hospital, which is required for the visa application. We also assist with the application process.
                                </p>
                            </details>

                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    Do you provide airport transfers?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    Yes, we provide complimentary airport pickup and drop-off services for patients and their attendants.
                                </p>
                            </details>
                        </div>
                    </div>

                    {/* Section 4: Payment */}
                    <div style={{ marginBottom: '4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><CreditCard size={32} /></div>
                            <h2 style={{ fontSize: '2rem', color: 'var(--color-gray-900)' }}>Payment & Insurance</h2>
                        </div>

                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    How do I pay for my treatment?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    Payments are made directly to the hospital. Most hospitals accept wire transfers, credit cards, and cash. We ensure you receive a transparent estimate beforehand.
                                </p>
                            </details>

                            <details style={{ background: 'white', border: '1px solid var(--color-gray-200)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
                                <summary style={{ fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    Does my insurance cover treatment in India?
                                </summary>
                                <p style={{ marginTop: '1rem', color: 'var(--color-gray-600)', lineHeight: '1.6' }}>
                                    This depends on your insurance provider. Many international insurance companies cover treatment at JCI accredited hospitals. We can help you check with your provider and assist with the necessary paperwork.
                                </p>
                            </details>
                        </div>
                    </div>

                    <div style={{ marginTop: '4rem', textAlign: 'center', padding: '3rem', background: 'var(--color-gray-50)', borderRadius: 'var(--radius)' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Still have questions?</h3>
                        <p style={{ color: 'var(--color-gray-600)', marginBottom: '1.5rem' }}>
                            Our team is available 24/7 to assist you.
                        </p>
                        <Link href="/contact" className="btn btn-primary">
                            Contact Us
                        </Link>
                    </div>

                </div>
            </div>
        </>
    );
}
