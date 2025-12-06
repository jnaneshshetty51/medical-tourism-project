'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, XCircle, Eye, EyeOff } from 'lucide-react';

function ResetPasswordPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [tokenValid, setTokenValid] = useState<boolean | null>(null);

    const token = searchParams.get('token');
    const email = searchParams.get('email');

    useEffect(() => {
        if (!token || !email) {
            setTokenValid(false);
            setError('Invalid reset link. Please request a new password reset.');
        } else {
            setTokenValid(true);
        }
    }, [token, email]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, token, password }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/login?passwordReset=true');
                }, 2000);
            } else {
                setError(data.message || 'Failed to reset password. The link may have expired.');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (tokenValid === false) {
        return (
            <div className="container section" style={{ maxWidth: '500px', marginTop: '2rem' }}>
                <div style={{
                    border: '1px solid var(--color-gray-200)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '2.5rem',
                    background: 'white',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                    textAlign: 'center'
                }}>
                    <XCircle size={64} style={{ color: '#ef4444', margin: '0 auto 2rem' }} />
                    <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                        Invalid Reset Link
                    </h1>
                    <p style={{ color: 'var(--color-gray-600)', marginBottom: '2rem' }}>
                        {error}
                    </p>
                    <Link href="/forgot-password" className="btn btn-primary">
                        Request New Reset Link
                    </Link>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="container section" style={{ maxWidth: '500px', marginTop: '2rem' }}>
                <div style={{
                    border: '1px solid var(--color-gray-200)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '2.5rem',
                    background: 'white',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                    textAlign: 'center'
                }}>
                    <CheckCircle2 size={64} style={{ color: '#10b981', margin: '0 auto 2rem' }} />
                    <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                        Password Reset Successful!
                    </h1>
                    <p style={{ color: 'var(--color-gray-600)', marginBottom: '2rem' }}>
                        Your password has been reset successfully. Redirecting to login...
                    </p>
                    <Link href="/login" className="btn btn-primary">
                        Go to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container section" style={{ maxWidth: '500px', marginTop: '2rem' }}>
            <div style={{
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.5rem',
                background: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-primary)', textAlign: 'center' }}>
                    Reset Your Password
                </h1>
                <p style={{ textAlign: 'center', color: 'var(--color-gray-500)', marginBottom: '2rem' }}>
                    Enter your new password below
                </p>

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
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>New Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                                className="input"
                                style={{ width: '100%', padding: '0.75rem', paddingRight: '3rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                placeholder="Enter new password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '0.75rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--color-gray-500)',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginTop: '0.25rem' }}>
                            Must be at least 6 characters
                        </p>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Confirm Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                                className="input"
                                style={{ width: '100%', padding: '0.75rem', paddingRight: '3rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                placeholder="Confirm new password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '0.75rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--color-gray-500)',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                            >
                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary"
                        style={{ width: '100%', marginBottom: '1.5rem' }}
                    >
                        {loading ? 'Resetting Password...' : 'Reset Password'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>
                    <Link href="/login" className="text-primary" style={{ fontWeight: 600 }}>Back to Login</Link>
                </div>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ResetPasswordPageContent />
        </Suspense>
    );
}

