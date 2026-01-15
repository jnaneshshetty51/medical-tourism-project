'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, XCircle, Loader2, Mail } from 'lucide-react';

function VerifyEmailPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'idle'>('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const token = searchParams.get('token');
        const email = searchParams.get('email');

        if (!token || !email) {
            setStatus('error');
            setMessage('Invalid verification link. Please check your email and try again.');
            return;
        }

        // Verify email
        fetch(`/api/auth/verify-email?token=${token}&email=${encodeURIComponent(email)}`)
            .then(async (res) => {
                const data = await res.json();
                if (res.ok) {
                    setStatus('success');
                    setMessage('Your email has been verified successfully!');
                    // Redirect based on user role
                    const redirectPath = data.role === 'HOSPITAL' 
                        ? '/login?verified=true&role=hospital' 
                        : '/login?verified=true';
                    setTimeout(() => {
                        router.push(redirectPath);
                    }, 3000);
                } else {
                    setStatus('error');
                    setMessage(data.message || 'Verification failed. The link may have expired.');
                }
            })
            .catch(() => {
                setStatus('error');
                setMessage('An error occurred. Please try again.');
            });
    }, [searchParams, router]);

    const handleResend = async () => {
        const email = searchParams.get('email');
        if (!email) return;

        setStatus('loading');
        try {
            const res = await fetch('/api/auth/verify-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();
            if (res.ok) {
                setStatus('success');
                setMessage('Verification email sent! Please check your inbox.');
            } else {
                setStatus('error');
                setMessage(data.message || 'Failed to resend verification email.');
            }
        } catch (error) {
            setStatus('error');
            setMessage('An error occurred. Please try again.');
        }
    };

    return (
        <div className="container section" style={{ maxWidth: '600px', marginTop: '4rem' }}>
            <div style={{
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '3rem',
                background: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                textAlign: 'center'
            }}>
                {status === 'loading' && (
                    <>
                        <Loader2 size={64} className="animate-spin" style={{ color: 'var(--color-primary)', margin: '0 auto 2rem' }} />
                        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                            Verifying Your Email
                        </h1>
                        <p style={{ color: 'var(--color-gray-600)' }}>
                            Please wait while we verify your email address...
                        </p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <CheckCircle2 size={64} style={{ color: '#10b981', margin: '0 auto 2rem' }} />
                        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                            Email Verified!
                        </h1>
                        <p style={{ color: 'var(--color-gray-600)', marginBottom: '2rem' }}>
                            {message}
                        </p>
                        <p style={{ color: 'var(--color-gray-500)', fontSize: '0.9rem' }}>
                            Redirecting to login page...
                        </p>
                        <Link href="/login" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            Go to Login
                        </Link>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <XCircle size={64} style={{ color: '#ef4444', margin: '0 auto 2rem' }} />
                        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                            Verification Failed
                        </h1>
                        <p style={{ color: 'var(--color-gray-600)', marginBottom: '2rem' }}>
                            {message}
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                            <button
                                onClick={handleResend}
                                className="btn btn-primary"
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            >
                                <Mail size={18} />
                                Resend Verification Email
                            </button>
                            <Link href="/login" className="text-primary" style={{ fontSize: '0.9rem' }}>
                                Back to Login
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyEmailPageContent />
        </Suspense>
    );
}

