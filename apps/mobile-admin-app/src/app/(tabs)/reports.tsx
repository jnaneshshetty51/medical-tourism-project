/**
 * Admin App - Reports Screen (Tab - redirects to list)
 */

import { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function ReportsScreen() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the reports list page
    router.replace('/(pages)/reports');
  }, []);

  return null;
}
