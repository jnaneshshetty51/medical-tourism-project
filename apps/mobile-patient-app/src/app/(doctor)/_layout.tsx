/**
 * Doctor Layout
 */

import { Stack } from 'expo-router';

export default function DoctorLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitle: 'Doctor Portal',
      }}
    >
      <Stack.Screen name="dashboard" />
    </Stack>
  );
}
