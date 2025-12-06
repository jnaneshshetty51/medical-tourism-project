'use client';

import { useState, useEffect, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';

function LoginPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [requires2FA, setRequires2FA] = useState(false);
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [pendingEmail, setPendingEmail] = useState('');

    useEffect(() => {
        const registered = searchParams.get('registered');
        const verified = searchParams.get('verified');
        const passwordReset = searchParams.get('passwordReset');

        if (registered) {
            setSuccessMessage('Account created! Please check your email to verify your account before logging in.');
        }
        if (verified) {
            const role = searchParams.get('role');
            if (role === 'hospital') {
                setSuccessMessage('Email verified successfully! You can now log in to the hospital portal.');
            } else {
                setSuccessMessage('Email verified successfully! You can now log in.');
            }
        }
        if (passwordReset) {
            setSuccessMessage('Password reset successfully! You can now log in with your new password.');
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');

        try {
            if (requires2FA && twoFactorCode) {
                // Verify 2FA code and complete login
                const verifyRes = await fetch('/api/auth/verify-2fa', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: pendingEmail, code: twoFactorCode }),
                });

                const verifyData = await verifyRes.json();
                if (!verifyRes.ok) {
                    setError(verifyData.error || 'Invalid verification code');
                    setLoading(false);
                    return;
                }

                // 2FA verified, complete login with credentials
                const result = await signIn('credentials', {
                    email: pendingEmail,
                    password,
                    redirect: false,
                });

                if (result?.error) {
                    setError('Login failed. Please try again.');
                } else {
                    redirectUser();
                }
                setLoading(false);
                return;
            }

            // First verify password
            const passwordCheck = await fetch('/api/auth/verify-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const passwordData = await passwordCheck.json();

            if (!passwordCheck.ok) {
                if (passwordData.error === 'EMAIL_NOT_VERIFIED') {
                    setError('Please verify your email address before logging in. Check your inbox for the verification link.');
                } else {
                    setError(passwordData.error || 'Invalid email or password');
                }
                setLoading(false);
                return;
            }

            // Password is correct
            if (passwordData.requires2FA) {
                // Require 2FA
                setRequires2FA(true);
                setPendingEmail(email);
                setLoading(false);
                return;
            }

            // No 2FA required, complete login
            const result = await signIn('credentials', {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError('Login failed. Please try again.');
            } else {
                redirectUser();
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const redirectUser = async () => {
        try {
            const userRes = await fetch('/api/auth/session');
            const session = await userRes.json();
            const userRole = session?.user?.role;
            
            if (userRole === 'HOSPITAL') {
                router.push('/hospital/dashboard');
            } else if (userRole === 'SUPER_ADMIN' || userRole === 'STAFF') {
                router.push('/admin');
            } else {
                router.push('/patient/dashboard');
            }
            router.refresh();
        } catch (err) {
            router.push('/patient/dashboard');
            router.refresh();
        }
    };

    const handleSocialLogin = async (provider: 'google' | 'facebook') => {
        setLoading(true);
        setError('');
        try {
            await signIn(provider, { callbackUrl: '/patient/dashboard' });
        } catch (err) {
            setError('Failed to sign in with ' + provider);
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
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-primary)', textAlign: 'center' }}>
                    Welcome Back
                </h1>
                <p style={{ textAlign: 'center', color: 'var(--color-gray-500)', marginBottom: '2rem' }}>
                    Sign in to access your dashboard
                </p>

                {successMessage && (
                    <div style={{
                        background: '#d1fae5',
                        border: '1px solid #10b981',
                        color: '#065f46',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <CheckCircle2 size={18} />
                        <span>{successMessage}</span>
                    </div>
                )}

                {error && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#b91c1c',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius)',
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Social Login Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                    <button
                        type="button"
                        onClick={() => handleSocialLogin('google')}
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid var(--color-gray-300)',
                            borderRadius: 'var(--radius)',
                            background: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.6 : 1,
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => !loading && (e.currentTarget.style.background = 'var(--color-gray-50)')}
                        onMouseOut={(e) => !loading && (e.currentTarget.style.background = 'white')}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        Continue with Google
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSocialLogin('facebook')}
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '1px solid var(--color-gray-300)',
                            borderRadius: 'var(--radius)',
                            background: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.6 : 1,
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => !loading && (e.currentTarget.style.background = 'var(--color-gray-50)')}
                        onMouseOut={(e) => !loading && (e.currentTarget.style.background = 'white')}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                        Continue with Facebook
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ flex: 1, height: '1px', background: 'var(--color-gray-300)' }}></div>
                    <span style={{ padding: '0 1rem', color: 'var(--color-gray-500)', fontSize: '0.9rem' }}>OR</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--color-gray-300)' }}></div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                            <Mail size={18} style={{ color: 'var(--color-gray-500)' }} />
                            Email
                        </label>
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

                    {!requires2FA ? (
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                <Lock size={18} style={{ color: 'var(--color-gray-500)' }} />
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="input"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-gray-300)' }}
                                placeholder="Enter your password"
                            />
                        </div>
                    ) : (
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{
                                background: '#dbeafe',
                                border: '1px solid #3b82f6',
                                borderRadius: 'var(--radius)',
                                padding: '1rem',
                                marginBottom: '1rem'
                            }}>
                                <p style={{ fontSize: '0.9rem', color: '#1e40af', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    Two-Factor Authentication Required
                                </p>
                                <p style={{ fontSize: '0.85rem', color: '#1e40af' }}>
                                    Enter the 6-digit code from your authenticator app
                                </p>
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                                <Lock size={18} style={{ color: 'var(--color-gray-500)' }} />
                                Verification Code
                            </label>
                            <input
                                type="text"
                                value={twoFactorCode}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                    setTwoFactorCode(value);
                                    setError('');
                                }}
                                required
                                maxLength={6}
                                className="input"
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius)',
                                    border: '1px solid var(--color-gray-300)',
                                    fontSize: '1.25rem',
                                    textAlign: 'center',
                                    letterSpacing: '0.5rem',
                                    fontFamily: 'monospace'
                                }}
                                placeholder="000000"
                                autoFocus
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    setRequires2FA(false);
                                    setTwoFactorCode('');
                                    setPendingEmail('');
                                }}
                                style={{
                                    marginTop: '0.5rem',
                                    fontSize: '0.875rem',
                                    color: 'var(--color-primary)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                }}
                            >
                                ← Back to password
                            </button>
                        </div>
                    )}

                    <div style={{ textAlign: 'right', marginBottom: '2rem' }}>
                        <Link href="/forgot-password" className="text-primary" style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                            Forgot Password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary"
                        style={{ width: '100%', marginBottom: '1.5rem' }}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                    <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-gray-500)' }}>
                        Don't have an account? <Link href="/signup" className="text-primary" style={{ fontWeight: 600 }}>Sign up</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <LoginPageContent />
        </Suspense>
    );
}
