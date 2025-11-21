import { Mail, Phone, MapPin, Clock } from 'lucide-react';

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
                                <div style={{ color: 'var(--color-gray-500)' }}>+91 98765 43210</div>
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

                <div style={{ background: 'var(--color-gray-50)', padding: '2rem', borderRadius: 'var(--radius)' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Send us a Message</h3>
                    <form>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Name</label>
                                <input type="text" className="input" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Email</label>
                                <input type="email" className="input" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }} />
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Subject</label>
                            <select style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}>
                                <option>General Enquiry</option>
                                <option>Treatment Cost</option>
                                <option>Partnership</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Message</label>
                            <textarea style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)', minHeight: '150px' }}></textarea>
                        </div>

                        <button type="submit" className="btn btn-primary">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    );
}
