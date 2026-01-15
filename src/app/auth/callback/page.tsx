'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AuthCallback() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role) {
            const role = session.user.role;

            // Role-based routing
            if (role === 'HOSPITAL') {
                router.push('/hospital/dashboard');
            } else if (role === 'SUPER_ADMIN' || role === 'STAFF') {
                router.push('/admin');
            } else if (role === 'DOCTOR') {
                router.push('/doctor/dashboard');
            } else {
                // Default to patient dashboard
                router.push('/patient/dashboard');
            }
        } else if (status === 'unauthenticated') {
            // Not authenticated, redirect to login
            router.push('/login');
        }
    }, [session, status, router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
            <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Signing you in...
                </h2>
                <p className="text-gray-600">
                    Redirecting to your dashboard
                </p>
            </div>
        </div>
    );
}
