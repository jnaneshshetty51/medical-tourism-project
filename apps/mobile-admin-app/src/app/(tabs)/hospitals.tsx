/**
 * Admin App - Hospital Coordination Screen (Operations Admin)
 * Redirects to the full hospitals page with tab context
 */

import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function HospitalsTabScreen() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/(pages)/hospitals');
  }, []);

  return (
    <View style={s.root}>
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
});
