'use client';

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Calendar, Users, Clock, ClipboardList, ArrowRight, Activity } from "lucide-react";
import Link from 'next/link';

export default function DoctorDashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [cases, setCases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchCases();
        } else if (status === 'authenticated') {
            router.push('/');
        }
    }, [status, session, router]);

    const fetchCases = async () => {
        try {
            const res = await fetch('/api/doctor/cases');
            if (res.ok) {
                const data = await res.json();
                setCases(data.cases || []);
            }
        } catch (error) {
            console.error('Error fetching cases:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || status === 'loading') {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const pendingCasesCount = cases.filter(c => c.assignmentStatus === 'ASSIGNED').length;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Doctor Dashboard</h1>
                    <p className="text-slate-500">Welcome back, Dr. {session?.user?.name}</p>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                    title="Assigned Cases"
                    value={cases.length.toString()}
                    icon={<Activity className="text-blue-600" size={24} />}
                    bg="bg-blue-50"
                />
                <StatsCard
                    title="Active Patients"
                    value={new Set(cases.map(c => c.patientId)).size.toString()}
                    icon={<Users className="text-green-600" size={24} />}
                    bg="bg-green-50"
                />
                <StatsCard
                    title="Action Required"
                    value={pendingCasesCount.toString()}
                    icon={<ClipboardList className="text-purple-600" size={24} />}
                    bg="bg-purple-50"
                />
                <StatsCard
                    title="Next Appt"
                    value="--"
                    icon={<Clock className="text-orange-600" size={24} />}
                    bg="bg-orange-50"
                />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-800">Your Assigned Cases</h2>
                    <Link href="/doctor/cases" className="text-sm font-medium text-blue-600 hover:text-blue-700">View All</Link>
                </div>

                {cases.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ClipboardList className="text-slate-300" size={32} />
                        </div>
                        <h3 className="text-slate-800 font-medium">No cases assigned</h3>
                        <p className="text-slate-500 text-sm mt-1">When a hospital assigns you to a case, it will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Patient</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Treatment</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Your Role</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Assigned</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {cases.map((c) => (
                                    <tr key={c.assignmentId} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-slate-900">{c.patient?.name || 'Unknown Patient'}</div>
                                            <div className="text-xs text-slate-500">{c.patient?.country}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {c.treatmentType || 'General Consultation'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                                                {c.role.toLowerCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${c.assignmentStatus === 'ACCEPTED' ? 'bg-green-100 text-green-800' :
                                                    c.assignmentStatus === 'ASSIGNED' ? 'bg-amber-100 text-amber-800' :
                                                        'bg-slate-100 text-slate-800'
                                                }`}>
                                                {c.assignmentStatus}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {new Date(c.assignedAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                href={`/doctor/cases/${c.id}`}
                                                className="text-blue-600 hover:text-blue-700 font-medium text-sm inline-flex items-center gap-1"
                                            >
                                                Details <ArrowRight size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

function StatsCard({ title, value, icon, bg }: { title: string; value: string; icon: React.ReactNode; bg: string }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bg}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">{title}</p>
                <p className="text-2xl font-bold text-slate-800">{value}</p>
            </div>
        </div>
    );
}
