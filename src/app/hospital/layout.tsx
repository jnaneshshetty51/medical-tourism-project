import HospitalLayout from '@/components/hospital/HospitalLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';

export default function HospitalRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HospitalLayout navLinks={hospitalNavLinks} title="Hospital Dashboard">
      {children}
    </HospitalLayout>
  );
}

