/**
 * Hospital Dashboard Screen
 */

import { View, Text, StyleSheet } from 'react-native';
import { useAuthStore } from '@store/authStore';

export default function HospitalDashboard() {
  const { user } = useAuthStore();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hospital Dashboard</Text>
      <Text style={styles.welcome}>Welcome, {user?.name || user?.email}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  welcome: {
    fontSize: 16,
    color: '#666',
  },
});
