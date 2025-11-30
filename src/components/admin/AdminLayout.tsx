'use client';

import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function AdminLayout({ children, title }: { children: React.ReactNode; title?: string }) {
    const { data: session } = useSession();
    const role = session?.user?.role;

    const allLinks = [
        { href: '/admin/dashboard', label: 'Overview', icon: '📊', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/cases', label: 'Cases', icon: '📋', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/patients', label: 'Patients', icon: '👥', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/staff', label: 'Staff & Team', icon: '👨‍💼', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/travel', label: 'Travel & Logistics', icon: '✈️', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/cms', label: 'Hospitals & Treatments', icon: '🏥', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/documents', label: 'Documents', icon: '📁', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/finance', label: 'Payments & Finance', icon: '💰', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/appointments', label: 'Appointments', icon: '📅', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/operations', label: 'Operations', icon: '⚙️', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/cms/blog', label: 'Content / CMS', icon: '📝', roles: ['SUPER_ADMIN'] },
        { href: '/admin/users', label: 'Users & Roles', icon: '👤', roles: ['SUPER_ADMIN'] },
        { href: '/admin/settings', label: 'Settings', icon: '⚙️', roles: ['SUPER_ADMIN'] },
    ];

    const navLinks = allLinks.filter(link =>
        role && link.roles.includes(role)
    );

    return (
        <DashboardLayout navLinks={navLinks} title={title}>
            {children}
        </DashboardLayout>
    );
}
