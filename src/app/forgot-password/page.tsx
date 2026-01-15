'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(true);
            } else {
                setError(data.message || 'Something went wrong. Please try again.');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container section" style={{ maxWidth: '500px', marginTop: '2rem' }}>
            <div style={{
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.5rem',
                background: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
                <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-gray-600)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                    <ArrowLeft size={16} />
                    Back to Login
                </Link>

                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-primary)', textAlign: 'center' }}>
                    Reset Password
                </h1>
                <p style={{ textAlign: 'center', color: 'var(--color-gray-500)', marginBottom: '2rem' }}>
                    Enter your email address and we'll send you a link to reset your password.
                </p>

                {success ? (
                    <div style={{
                        background: '#d1fae5',
                        border: '1px solid #10b981',
                        color: '#065f46',
                        padding: '1.5rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        textAlign: 'center'
                    }}>
                        <Mail size={32} style={{ margin: '0 auto 1rem', color: '#10b981' }} />
                        <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Check Your Email</p>
                        <p style={{ fontSize: '0.9rem' }}>
                            If an account exists with this email, we've sent a password reset link. Please check your inbox and follow the instructions.
                        </p>
                    </div>
                ) : (
                    <>
                        {error && (
                            <div style={{
                                background: '#fee2e2',
                                color: '#b91c1c',
                                padding: '0.75rem',
                                borderRadius: 'var(--radius)',
                                marginBottom: '1.5rem',
                                fontSize: '0.9rem',
                                textAlign: 'center'
                            }}>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="input"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                    placeholder="your.email@example.com"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn btn-primary"
                                style={{ width: '100%', marginBottom: '1.5rem' }}
                            >
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    </>
                )}

                <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>
                    Remember your password? <Link href="/login" className="text-primary" style={{ fontWeight: 600 }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
}

