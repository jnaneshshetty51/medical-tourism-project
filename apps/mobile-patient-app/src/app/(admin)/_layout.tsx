/**
 * Admin Layout
 */

import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitle: 'Admin Portal',
      }}
    >
      <Stack.Screen name="dashboard" />
    </Stack>
  );
}
