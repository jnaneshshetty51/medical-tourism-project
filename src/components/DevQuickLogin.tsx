'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { Shield, Hospital, User, Ghost } from 'lucide-react';

export default function DevQuickLogin() {
    const [loading, setLoading] = useState<string | null>(null);

    const handleQuickLogin = async (email: string, role: string) => {
        setLoading(role);
        try {
            await signIn('credentials', {
                email,
                password: email.includes('admin') ? 'admin123' : 
                          email.includes('staff') ? 'staff123' : 
                          email.includes('hospital') ? 'hospital123' : 'patient123',
                callbackUrl: email.includes('admin') || email.includes('staff') ? '/admin' : 
                              email.includes('hospital') ? '/hospital/dashboard' : '/patient/dashboard',
            });
        } catch (error) {
            console.error('Quick login failed:', error);
        } finally {
            setLoading(null);
        }
    };

    if (process.env.NODE_ENV === 'production') return null;

    return (
        <div className="mt-8 p-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-teal-500/10 pointer-events-none" />
            
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                        <Ghost className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white tracking-tight">Mock Login</h3>
                        <p className="text-xs text-slate-400 font-medium">Developer Quick Access</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                        onClick={() => handleQuickLogin('admin@astraveda.com', 'admin')}
                        disabled={!!loading}
                        className="flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-indigo-500/50 rounded-xl transition-all group/btn"
                    >
                        <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center group-hover/btn:scale-110 transition-transform">
                            <Shield className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-bold text-slate-200">Super Admin</p>
                            <p className="text-[10px] text-slate-500 font-mono">admin@astraveda.com</p>
                        </div>
                    </button>

                    <button
                        onClick={() => handleQuickLogin('hospital1@test.com', 'hospital')}
                        disabled={!!loading}
                        className="flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 rounded-xl transition-all group/btn"
                    >
                        <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center group-hover/btn:scale-110 transition-transform">
                            <Hospital className="w-5 h-5 text-teal-400" />
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-bold text-slate-200">Hospital Admin</p>
                            <p className="text-[10px] text-slate-500 font-mono">hospital1@test.com</p>
                        </div>
                    </button>

                    <button
                        onClick={() => handleQuickLogin('patient1@test.com', 'patient')}
                        disabled={!!loading}
                        className="flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-xl transition-all group/btn"
                    >
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center group-hover/btn:scale-110 transition-transform">
                            <User className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-bold text-slate-200">Test Patient</p>
                            <p className="text-[10px] text-slate-500 font-mono">patient1@test.com</p>
                        </div>
                    </button>

                    <button
                        onClick={() => handleQuickLogin('staff@astraveda.com', 'staff')}
                        disabled={!!loading}
                        className="flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 rounded-xl transition-all group/btn"
                    >
                        <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center group-hover/btn:scale-110 transition-transform">
                            <Shield className="w-5 h-5 text-amber-400" />
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-bold text-slate-200">Staff User</p>
                            <p className="text-[10px] text-slate-500 font-mono">staff@astraveda.com</p>
                        </div>
                    </button>
                </div>
            </div>
            
            {/* Simple Progress Bar if Loading */}
            {loading && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800 overflow-hidden">
                    <div className="h-full bg-indigo-500 animate-progress origin-left" />
                </div>
            )}

            <style jsx>{`
                @keyframes progress {
                    0% { transform: scaleX(0); }
                    100% { transform: scaleX(1); }
                }
                .animate-progress {
                    animation: progress 2s ease-in-out infinite;
                }
            `}</style>
        </div>
    );
}
