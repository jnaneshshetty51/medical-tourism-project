'use client';

import HospitalDashboardLayout from '@/components/hospital/HospitalDashboardLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';

export default function HospitalRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HospitalDashboardLayout navLinks={hospitalNavLinks}>
      {children}
    </HospitalDashboardLayout>
  );
}
