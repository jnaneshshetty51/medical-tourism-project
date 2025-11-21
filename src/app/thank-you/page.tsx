import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

export default function ThankYou() {
    return (
        <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem', color: 'var(--color-primary)' }}>
                <CheckCircle size={80} />
            </div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>Request Submitted Successfully</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-gray-500)', maxWidth: '600px', margin: '0 auto 3rem' }}>
                Thank you for trusting AstraVeda. Our medical team will review your details and contact you within 24–48 hours with a personalised treatment plan.
            </p>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <Link href="/" className="btn btn-primary">
                    Back to Home
                </Link>
                <a href="https://wa.me/your-number" className="btn btn-secondary">
                    Chat on WhatsApp
                </a>
            </div>
        </div>
    );
}
