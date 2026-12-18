'use client';

import { trackEvent } from '@/lib/analytics';
import { FormEvent, useState } from 'react';

export default function ContactForm() {
    const [pending, setPending] = useState(false);
    const [status, setStatus] = useState('');
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        setPending(true);
        setStatus('');
        try {
            const response = await fetch('/api/contact', { method: 'POST', body: new FormData(form) });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Message delivery failed.');
            form.reset();
            setStatus('Message sent.');
            trackEvent('contact_form_submit', { category: 'Contact', label: 'General Inquiry' });
        } catch (error) {
            setStatus(error instanceof Error ? error.message : 'Message delivery failed. Please try again.');
        } finally {
            setPending(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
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
                type="submit" disabled={pending}
                style={{ padding: '1rem 2rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius)', fontWeight: 600, cursor: 'pointer' }}
            >
                {pending ? 'Sending…' : 'Send Message'}
            </button>
            <p role="status">{status}</p>
        </form>
    );
}
