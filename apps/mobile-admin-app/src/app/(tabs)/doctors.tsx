/**
 * Admin App - Doctors Screen (Tab - redirects to list)
 */

import { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function DoctorsScreen() {
  const router = useRouter();

  useEffect(() => {
    // Navigate to the doctors list page
    router.push('/(pages)/doctors');
  }, []);

  return null;
}
