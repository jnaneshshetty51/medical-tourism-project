'use client';

import { useState, useEffect, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, AlertCircle, CheckCircle2, ArrowRight, Shield } from 'lucide-react';
import DevQuickLogin from '@/components/DevQuickLogin';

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
                /*
                if (passwordData.error === 'EMAIL_NOT_VERIFIED') {
                    setError('Please verify your email address before logging in. Check your inbox for the verification link.');
                } else {
                    setError(passwordData.error || 'Invalid email or password');
                }
                */
                setError(passwordData.error || 'Invalid email or password');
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
                if (result.error === 'CredentialsSignin') {
                    setError('Invalid email or password. Please try again.');
                } else {
                    setError(result.error || 'Login failed. Please try again.');
                }
            } else if (result?.ok) {
                redirectUser();
            } else {
                setError('Login failed. Please try again.');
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

    const handleSocialLogin = async (provider: 'google' | 'facebook' | 'cognito') => {
        setLoading(true);
        setError('');
        try {
            await signIn(provider, { callbackUrl: '/auth/callback' });
        } catch (err) {
            setError('Failed to sign in with ' + provider);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50 -z-10"></div>
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMxNDc2NmUiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-40 -z-10"></div>

            <div className="w-full max-w-md">
                {/* Logo/Brand Section */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 mb-4 shadow-lg">
                        <Shield className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Welcome Back
                    </h1>
                    <p className="text-gray-600">
                        Sign in to continue to your account
                    </p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 backdrop-blur-sm">
                    {successMessage && (
                        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-emerald-800">{successMessage}</p>
                        </div>
                    )}

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-800">{error}</p>
                        </div>
                    )}

                    {/* Social Login Buttons */}
                    <div className="space-y-3 mb-6">
                        <button
                            type="button"
                            onClick={() => handleSocialLogin('google')}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-700 font-medium hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Continue with Google
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSocialLogin('facebook')}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-700 font-medium hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                            Continue with Facebook
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSocialLogin('cognito')}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-700 font-medium hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M15.3533 0.640137C16.892 0.640137 18.2387 1.48814 18.9667 2.7668L22.992 9.7748C23.7053 11.0255 23.7053 12.5641 22.992 13.8295L19.2627 20.3175C18.6693 21.3628 17.5253 22 16.324 22H8.86533C7.664 22 6.52 21.3628 5.92667 20.3175L2.19733 13.8295C1.484 12.5641 1.484 11.0255 2.19733 9.7748L6.208 2.7668C6.936 1.48814 8.28267 0.640137 9.82133 0.640137H15.3533ZM16.3627 3.52014H9.86667L6.46 9.4748C6.27333 9.8028 6.27333 10.2081 6.46 10.5361L9.13867 15.2028L13.1147 8.3548L16.3627 3.52014ZM10.592 17.7268L8.244 13.6361L5.58667 18.2468H10.592Z" fill="#F90" />
                            </svg>
                            Continue with Cognito
                        </button>
                    </div>

                    {/* Divider */}
                    <div className="relative mb-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white text-gray-500 font-medium">Or continue with email</span>
                        </div>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email Field */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="block w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 outline-none text-gray-900 placeholder-gray-400"
                                    placeholder="your.email@example.com"
                                />
                            </div>
                        </div>

                        {/* Password or 2FA Field */}
                        {!requires2FA ? (
                            <div>
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="block w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 outline-none text-gray-900 placeholder-gray-400"
                                        placeholder="Enter your password"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                                    <p className="text-sm font-semibold text-blue-900 mb-1">
                                        Two-Factor Authentication Required
                                    </p>
                                    <p className="text-xs text-blue-700">
                                        Enter the 6-digit code from your authenticator app
                                    </p>
                                </div>
                                <div>
                                    <label htmlFor="2fa" className="block text-sm font-semibold text-gray-700 mb-2">
                                        Verification Code
                                    </label>
                                    <input
                                        id="2fa"
                                        type="text"
                                        value={twoFactorCode}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                            setTwoFactorCode(value);
                                            setError('');
                                        }}
                                        required
                                        maxLength={6}
                                        className="block w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 outline-none text-gray-900 text-center text-2xl tracking-widest font-mono"
                                        placeholder="000000"
                                        autoFocus
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setRequires2FA(false);
                                        setTwoFactorCode('');
                                        setPendingEmail('');
                                    }}
                                    className="text-sm text-teal-600 hover:text-teal-700 font-medium transition-colors"
                                >
                                    ← Back to password
                                </button>
                            </div>
                        )}

                        {/* Forgot Password */}
                        <div className="flex items-center justify-between">
                            <div></div>
                            <Link
                                href="/forgot-password"
                                className="text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-teal-700 hover:to-cyan-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Sign Up Link */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            Don't have an account?{' '}
                            <Link
                                href="/signup"
                                className="font-semibold text-teal-600 hover:text-teal-700 transition-colors"
                            >
                                Sign up for free
                            </Link>
                        </p>
                    </div>
                </div>

                <DevQuickLogin />

                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-xs text-gray-500">
                        By signing in, you agree to our{' '}
                        <Link href="/terms" className="text-teal-600 hover:text-teal-700">Terms of Service</Link>
                        {' '}and{' '}
                        <Link href="/privacy" className="text-teal-600 hover:text-teal-700">Privacy Policy</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        }>
            <LoginPageContent />
        </Suspense>
    );
}
