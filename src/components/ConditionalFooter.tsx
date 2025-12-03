'use client';

import { usePathname } from 'next/navigation';
import Footer from './Footer';

export default function ConditionalFooter() {
    const pathname = usePathname();

    // Hide footer on all dashboard pages (admin, patient, hospital)
    // Note: We need to ensure we don't hide it on /hospitals (plural) which is the public listing
    if (pathname?.startsWith('/admin') ||
        pathname?.startsWith('/patient') ||
        (pathname?.startsWith('/hospital') && !pathname?.startsWith('/hospitals'))) {
        return null;
    }

    return <Footer />;
}

