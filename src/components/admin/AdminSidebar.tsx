'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    Building2,
    Stethoscope,
    Briefcase,
    FileText,
    Settings,
    Shield,
    Activity,
    LogOut
} from 'lucide-react';
import { signOut } from 'next-auth/react';

export default function AdminSidebar() {
    const pathname = usePathname();

    const menuItems = [
        { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { href: '/admin/cases', icon: Briefcase, label: 'Case Management' },
        { href: '/admin/patients', icon: Users, label: 'Patients' },
        { href: '/admin/hospitals', icon: Building2, label: 'Hospitals' },
        { href: '/admin/hospitals/review', icon: Shield, label: 'Directory review' },
        { href: '/admin/doctors', icon: Stethoscope, label: 'Doctors' },
        { href: '/admin/reports', icon: Activity, label: 'Reports & Analytics' },
        { href: '/admin/audit', icon: FileText, label: 'Audit Logs' },
        { href: '/admin/settings', icon: Settings, label: 'System Settings' },
    ];

    return (
        <aside className="md:fixed md:left-0 md:top-0 md:h-screen md:w-64 bg-slate-900 text-white flex flex-col z-50">
            {/* Logo Area */}
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                <Shield className="w-8 h-8 text-blue-500" />
                <div>
                    <span className="block font-bold text-lg leading-none">AstraVeda</span>
                    <span className="text-xs text-slate-400">Admin Console</span>
                </div>
            </div>

            {/* Navigation */}
            <nav aria-label="Staff navigation" className="flex gap-2 overflow-x-auto p-3 md:block md:flex-1 md:space-y-1 md:overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={pathname === item.href ? "page" : undefined}
                            className={`flex shrink-0 items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <Icon size={18} />
                            <span className="font-medium text-sm">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all font-medium text-sm"
                >
                    <LogOut size={18} />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
