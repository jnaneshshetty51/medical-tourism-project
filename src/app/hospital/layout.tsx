'use client';

import { usePathname } from 'next/navigation';
import HospitalDashboardLayout from '@/components/hospital/HospitalDashboardLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';

export default function HospitalRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboard = pathname === '/hospital/dashboard';

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <HospitalDashboardLayout navLinks={hospitalNavLinks}>
      {children}
    </HospitalDashboardLayout>
  );
}

