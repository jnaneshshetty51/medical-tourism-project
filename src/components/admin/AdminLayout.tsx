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
        
        // Phase 1: Lead Management
        { href: '/admin/leads', label: 'Leads', icon: '🎯', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Quote Management
        { href: '/admin/quotes', label: 'Quotes', icon: '💰', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/quotes/templates', label: 'Quote Templates', icon: '📝', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/quotes/compare', label: 'Comparative Quotes', icon: '⚖️', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Scheduling & Capacity
        { href: '/admin/calendar', label: 'Calendar', icon: '📅', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/capacity', label: 'Capacity Planning', icon: '📊', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Pricing & Finance
        { href: '/admin/pricing', label: 'Pricing & Currency', icon: '💱', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/finance', label: 'Payments & Finance', icon: '💰', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Documents
        { href: '/admin/documents', label: 'Documents', icon: '📁', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/documents/templates', label: 'Document Templates', icon: '📄', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/documents/requests', label: 'Document Requests', icon: '📋', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Communication
        { href: '/admin/communication', label: 'Communication Hub', icon: '📡', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Analytics & Intelligence
        { href: '/admin/analytics', label: 'Analytics', icon: '📈', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/analytics/advanced', label: 'Advanced Analytics', icon: '📊', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/intelligence', label: 'Competitor Intelligence', icon: '🔍', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Team Management
        { href: '/admin/staff', label: 'Staff & Team', icon: '👨‍💼', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/team/collaboration', label: 'Team Collaboration', icon: '🤝', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/team/doctors', label: 'Medical Team', icon: '👨‍⚕️', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Patient Experience
        { href: '/admin/journey', label: 'Patient Journey', icon: '🗺️', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/travel', label: 'Travel & Logistics', icon: '✈️', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/surveys', label: 'Patient Surveys', icon: '📋', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // Quality & Operations
        { href: '/admin/quality', label: 'Quality & Certifications', icon: '🏆', roles: ['SUPER_ADMIN', 'STAFF'] },
        { href: '/admin/operations', label: 'Operations', icon: '⚙️', roles: ['SUPER_ADMIN', 'STAFF'] },
        
        // CMS & Settings
        { href: '/admin/cms', label: 'Hospitals & Treatments', icon: '🏥', roles: ['SUPER_ADMIN', 'STAFF'] },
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
