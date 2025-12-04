import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';

export default function HospitalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout navLinks={hospitalNavLinks} title="Hospital Dashboard">
      {children}
    </DashboardLayout>
  );
}

