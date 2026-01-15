/**
 * Unified Search Screen
 */

import { Stack } from 'expo-router';
import UnifiedSearch from '@components/search/UnifiedSearch';

export default function SearchScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Search' }} />
      <UnifiedSearch />
    </>
  );
}
