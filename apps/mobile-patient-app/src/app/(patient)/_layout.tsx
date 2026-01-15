/**
 * Patient Layout
 */

import { Stack } from 'expo-router';

export default function PatientLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitle: 'Patient Portal',
      }}
    >
      <Stack.Screen name="dashboard" />
    </Stack>
  );
}
