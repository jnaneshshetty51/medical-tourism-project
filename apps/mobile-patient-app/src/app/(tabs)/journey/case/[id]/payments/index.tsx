import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import PaymentCard from '@components/payments/PaymentCard';

// Mock Data
const PAYMENT_DATA = [
  {
    id: '1',
    title: 'Initial Booking Advance',
    type: 'Platform Fee',
    amount: 500,
    currency: '$',
    date: '2024-03-10T10:00:00Z',
    status: 'COMPLETED',
  },
  {
    id: '2',
    title: 'Hospital Admission Deposit',
    type: 'Hospital Charge',
    amount: 2500,
    currency: '$',
    date: '2024-03-15T10:00:00Z',
    status: 'PENDING',
  },
  {
    id: '3',
    title: 'Post-Op Care Package',
    type: 'Additional Service',
    amount: 250,
    currency: '$',
    date: '2024-03-20T10:00:00Z',
    status: 'FAILED',
  }
];

export default function PaymentsScreen() {
  const router = useRouter();
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'DUE' | 'PAID'>('DUE');
  const [refreshing, setRefreshing] = useState(false);

  const getFilteredData = () => {
    if (activeTab === 'DUE') {
      return PAYMENT_DATA.filter(p => p.status === 'PENDING' || p.status === 'FAILED');
    }
    return PAYMENT_DATA.filter(p => p.status === 'COMPLETED' || p.status === 'REFUNDED');
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Payments</Text>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'DUE' && styles.activeTab]}
            onPress={() => setActiveTab('DUE')}
          >
            <Text style={[styles.tabText, activeTab === 'DUE' && styles.activeTabText]}>Due</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'PAID' && styles.activeTab]}
            onPress={() => setActiveTab('PAID')}
          >
            <Text style={[styles.tabText, activeTab === 'PAID' && styles.activeTabText]}>History</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={getFilteredData()}
        renderItem={({ item }) => (
          <PaymentCard
            {...item}
            onPress={() => router.push(`/(tabs)/journey/case/${caseId}/payments/${item.id}`)}
            status={item.status as any}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="card-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No {activeTab.toLowerCase()} payments</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#007AFF',
  },
  list: {
    padding: 16,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
});
