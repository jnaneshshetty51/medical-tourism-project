import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Contact Us | AstraVeda Global Care - Get in Touch',
    description: 'Contact AstraVeda Global Care for medical treatment queries, travel assistance, or service information. We\'re here to help 24/7.',
    keywords: 'contact medical tourism, India healthcare contact, medical treatment support, AstraVeda contact',
    openGraph: {
        title: 'Contact AstraVeda Global Care',
        description: 'Get in touch with our medical tourism support team',
        type: 'website',
    },
};

export default function ContactPage() {
    return (
        <div className="container section">
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Contact Us</h1>
                <p style={{ fontSize: '1.2rem', color: 'var(--color-gray-500)' }}>
                    We're here to help. Reach out to us for any queries regarding treatment, travel, or our services.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '4rem' }}>
                <div>
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Get in Touch</h3>

                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><Mail /></div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Email</div>
                                <a href="mailto:care@astraveda.io" style={{ color: 'var(--color-gray-500)' }}>care@astraveda.io</a>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><Phone /></div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Phone / WhatsApp</div>
                                <div style={{ color: 'var(--color-gray-500)' }}>+91 8660025993</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><MapPin /></div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Office</div>
                                <div style={{ color: 'var(--color-gray-500)' }}>
                                    123, MG Road, Bangalore<br />
                                    Karnataka, India - 560001
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ color: 'var(--color-primary)' }}><Clock /></div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Support Hours</div>
                                <div style={{ color: 'var(--color-gray-500)' }}>Mon - Sat: 9:00 AM - 8:00 PM IST</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Send us a Message</h3>
                    <form action="/api/contact" method="POST" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label htmlFor="name" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                required
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-gray-300)', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                        <div>
                            <label htmlFor="email" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                required
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-gray-300)', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                        <div>
                            <label htmlFor="phone" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Phone</label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-gray-300)', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                        <div>
                            <label htmlFor="subject" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Subject</label>
                            <input
                                type="text"
                                id="subject"
                                name="subject"
                                required
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-gray-300)', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                        <div>
                            <label htmlFor="message" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Message</label>
                            <textarea
                                id="message"
                                name="message"
                                required
                                rows={6}
                                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--color-gray-300)', borderRadius: 'var(--radius)' }}
                            />
                        </div>
                        <button
                            type="submit"
                            style={{ padding: '1rem 2rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius)', fontWeight: 600, cursor: 'pointer' }}
                        >
                            Send Message
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
