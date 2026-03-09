/**
 * Admin App - Settings Tab Screen
 * This tab is always hidden (href: null for all roles).
 * Settings are accessed via (pages)/settings.
 */

import { View, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function SettingsTabScreen() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/(pages)/settings' as any);
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );
}
