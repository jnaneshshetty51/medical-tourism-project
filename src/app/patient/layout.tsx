'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { patientNavLinks } from '@/lib/patientNav';

export default function PatientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
            {children}
        </DashboardLayout>
    );
}
