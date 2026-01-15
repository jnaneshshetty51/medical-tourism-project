/**
 * Hospital Layout
 */

import { Stack } from 'expo-router';

export default function HospitalLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitle: 'Hospital Portal',
      }}
    >
      <Stack.Screen name="dashboard" />
    </Stack>
  );
}
