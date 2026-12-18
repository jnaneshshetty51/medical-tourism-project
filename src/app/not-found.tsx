'use client';
import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="text-center max-w-lg">
                <h1 className="text-9xl font-bold text-primary opacity-20">404</h1>
                <h2 className="text-3xl font-bold text-gray-900 mt-[-2rem] mb-4">Page Not Found</h2>
                <p className="text-gray-600 mb-8 text-lg">
                    Oops! The page you are looking for has been moved or doesn't exist.
                    Let's get you back on track.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-100 transition-colors"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                    <Link
                        href="/"
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors shadow-lg hover:shadow-xl shadow-primary/20"
                    >
                        <Home size={18} />
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
