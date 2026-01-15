/**
 * Patient App - Auth Layout
 */

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="signup-method" />
      <Stack.Screen name="signup-phone" />
      <Stack.Screen name="verify-otp" />
      <Stack.Screen name="profile-setup" />
      <Stack.Screen name="terms-consent" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="verify-email" />
    </Stack>
  );
}
