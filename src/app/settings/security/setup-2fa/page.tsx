'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, CheckCircle2, XCircle, Copy, RefreshCw } from 'lucide-react';

export default function Setup2FAPage() {
    const router = useRouter();
    const [step, setStep] = useState<'setup' | 'verify'>('setup');
    const [secret, setSecret] = useState('');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [manualEntryKey, setManualEntryKey] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        fetchSetupData();
    }, []);

    const fetchSetupData = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/user/two-factor/setup');
            const data = await res.json();
            if (res.ok) {
                setSecret(data.secret);
                setQrCodeUrl(data.qrCodeUrl);
                setManualEntryKey(data.manualEntryKey);
            } else {
                setError(data.error || 'Failed to setup 2FA');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleCopyKey = () => {
        navigator.clipboard.writeText(manualEntryKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!verificationCode || verificationCode.length !== 6) {
            setError('Please enter a valid 6-digit code');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/user/two-factor/setup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ secret, code: verificationCode }),
            });

            const data = await res.json();
            if (res.ok) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/settings/security');
                }, 2000);
            } else {
                setError(data.error || 'Invalid verification code. Please try again.');
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="container section" style={{ maxWidth: '600px', marginTop: '2rem' }}>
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
                        Two-Factor Authentication Enabled!
                    </h1>
                    <p style={{ color: 'var(--color-gray-600)', marginBottom: '2rem' }}>
                        Your account is now protected with two-factor authentication. Redirecting to security settings...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="container section" style={{ maxWidth: '600px', marginTop: '2rem' }}>
            <div style={{
                border: '1px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.5rem',
                background: 'white',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        background: '#dbeafe',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem'
                    }}>
                        <Shield size={32} style={{ color: '#2563eb' }} />
                    </div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-primary)' }}>
                        Setup Two-Factor Authentication
                    </h1>
                    <p style={{ color: 'var(--color-gray-500)' }}>
                        Add an extra layer of security to your account
                    </p>
                </div>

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
                        <XCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {loading && !secret ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <RefreshCw size={32} className="animate-spin" style={{ color: 'var(--color-primary)', margin: '0 auto 1rem' }} />
                        <p style={{ color: 'var(--color-gray-500)' }}>Setting up 2FA...</p>
                    </div>
                ) : step === 'setup' ? (
                    <div>
                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                                Step 1: Scan QR Code
                            </h2>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-600)', marginBottom: '1.5rem' }}>
                                Scan this QR code with your authenticator app (Google Authenticator, Authy, Microsoft Authenticator, etc.)
                            </p>
                            <div style={{
                                background: 'white',
                                border: '2px solid var(--color-gray-200)',
                                borderRadius: 'var(--radius)',
                                padding: '1.5rem',
                                display: 'flex',
                                justifyContent: 'center',
                                marginBottom: '1.5rem'
                            }}>
                                {qrCodeUrl ? (
                                    <img src={qrCodeUrl} alt="QR Code" style={{ maxWidth: '250px', height: 'auto' }} />
                                ) : (
                                    <div style={{ padding: '3rem', color: 'var(--color-gray-500)' }}>Loading QR code...</div>
                                )}
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                                Step 2: Manual Entry (Alternative)
                            </h2>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-600)', marginBottom: '1rem' }}>
                                If you can't scan the QR code, enter this key manually:
                            </p>
                            <div style={{
                                background: 'var(--color-gray-50)',
                                border: '1px solid var(--color-gray-300)',
                                borderRadius: 'var(--radius)',
                                padding: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '1rem'
                            }}>
                                <code style={{
                                    fontSize: '0.875rem',
                                    fontFamily: 'monospace',
                                    color: 'var(--color-gray-900)',
                                    wordBreak: 'break-all',
                                    flex: 1
                                }}>
                                    {manualEntryKey}
                                </code>
                                <button
                                    onClick={handleCopyKey}
                                    style={{
                                        background: 'none',
                                        border: '1px solid var(--color-gray-300)',
                                        borderRadius: 'var(--radius)',
                                        padding: '0.5rem',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        color: 'var(--color-gray-700)',
                                        fontSize: '0.875rem'
                                    }}
                                >
                                    <Copy size={16} />
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                            </div>
                        </div>

                        <div style={{
                            background: '#fef3c7',
                            border: '1px solid #fbbf24',
                            borderRadius: 'var(--radius)',
                            padding: '1rem',
                            marginBottom: '2rem'
                        }}>
                            <p style={{ fontSize: '0.9rem', color: '#92400e', lineHeight: '1.6' }}>
                                <strong>Important:</strong> Make sure to save your backup key in a safe place. You'll need it if you lose access to your authenticator app.
                            </p>
                        </div>

                        <button
                            onClick={() => setStep('verify')}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                        >
                            Continue to Verification
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleVerify}>
                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-gray-900)' }}>
                                Step 3: Verify Setup
                            </h2>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-600)', marginBottom: '1.5rem' }}>
                                Enter the 6-digit code from your authenticator app to complete the setup:
                            </p>
                            <input
                                type="text"
                                value={verificationCode}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                    setVerificationCode(value);
                                    setError('');
                                }}
                                placeholder="000000"
                                required
                                maxLength={6}
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    fontSize: '1.5rem',
                                    textAlign: 'center',
                                    letterSpacing: '0.5rem',
                                    borderRadius: 'var(--radius)',
                                    border: '1px solid var(--color-gray-300)',
                                    fontFamily: 'monospace'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                type="button"
                                onClick={() => setStep('setup')}
                                className="btn"
                                style={{ flex: 1, border: '1px solid var(--color-gray-300)' }}
                                disabled={loading}
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                disabled={loading || verificationCode.length !== 6}
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                            >
                                {loading ? 'Verifying...' : 'Verify & Enable'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

