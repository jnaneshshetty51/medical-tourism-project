'use client';

import { trackEvent } from '@/lib/analytics';
import { FormEvent } from 'react';

export default function ContactForm() {
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        // We don't prevent default because we want the standard form submission to /api/contact to happen
        // unless we want to handle it via fetch. 
        // For simplicity and to match existing behavior, we allow default but track the attempt.
        // However, standard form submission unloads the page, so tracking might be lost.
        // Better approach: prevent default, track, then submit via fetch or form.submit().

        // Given this is a simple implementation, let's use fetch for better UX anyway (no page reload)
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());

        trackEvent('contact_form_submit', { category: 'Contact', label: 'General Inquiry' });

        // Submit to API
        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                alert('Message sent successfully!');
                (e.target as HTMLFormElement).reset();
            } else {
                alert('Something went wrong. Please try again.');
            }
        } catch (error) {
            console.error('Submission error:', error);
            alert('Error sending message.');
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
                type="submit"
                style={{ padding: '1rem 2rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius)', fontWeight: 600, cursor: 'pointer' }}
            >
                Send Message
            </button>
        </form>
    );
}
