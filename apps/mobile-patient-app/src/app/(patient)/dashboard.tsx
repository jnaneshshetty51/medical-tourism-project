/**
 * Patient Dashboard Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@store/authStore';
import { casesService } from '@services/api/cases';

export default function PatientDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
  });

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.welcome}>Welcome, {user?.name || user?.email}</Text>
      </View>

      {isLoading && <Text style={styles.loading}>Loading...</Text>}
      {error && <Text style={styles.error}>Error loading data</Text>}

      {data && (
        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{data.stats.totalCases}</Text>
            <Text style={styles.statLabel}>Total Cases</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{data.stats.activeCases}</Text>
            <Text style={styles.statLabel}>Active Cases</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{data.stats.quotesReceived}</Text>
            <Text style={styles.statLabel}>Quotes</Text>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  welcome: {
    fontSize: 16,
    color: '#666',
  },
  loading: {
    textAlign: 'center',
    padding: 20,
    color: '#666',
  },
  error: {
    textAlign: 'center',
    padding: 20,
    color: 'red',
  },
  stats: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  logoutButton: {
    margin: 20,
    padding: 16,
    backgroundColor: '#ff3b30',
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
