/**
 * Hospital App - Root Index
 * Redirects to splash screen on first load
 */

import { Redirect } from 'expo-router';

export default function Index() {
  // Always show splash screen first
  return <Redirect href="/(onboarding)/splash" />;
}
