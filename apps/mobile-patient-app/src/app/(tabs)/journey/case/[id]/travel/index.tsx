/**
 * Patient App - Travel Plan Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Linking } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { travelService } from '@services/api/travel';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function TravelScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['travel-plans'],
    queryFn: () => travelService.getPlans(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleDownloadDocument = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error: any) {
      console.error('Error opening document:', error);
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading travel plans...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading travel plans</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Travel Plans</Text>
        <TouchableOpacity
          style={styles.requestButton}
          onPress={() => router.push('/(tabs)/travel/requests')}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.requestButtonText}>Request</Text>
        </TouchableOpacity>
      </View>

      {data?.travelPlans && data.travelPlans.length > 0 ? (
        data.travelPlans.map((plan: any) => (
          <View key={plan.caseId} style={styles.planCard}>
            <Text style={styles.planTitle}>Case Travel Plan</Text>

            {plan.visaStatus && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="document-text" size={20} color="#007AFF" />
                  <Text style={styles.sectionTitle}>Visa Status</Text>
                </View>
                <Text style={styles.sectionValue}>{plan.visaStatus}</Text>
                {plan.visaExpiryDate && (
                  <Text style={styles.sectionSubtext}>
                    Expires: {new Date(plan.visaExpiryDate).toLocaleDateString()}
                  </Text>
                )}
              </View>
            )}

            {plan.flightDetails && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="airplane" size={20} color="#007AFF" />
                  <Text style={styles.sectionTitle}>Flight Details</Text>
                </View>
                {plan.flightDetails.departureDate && (
                  <Text style={styles.sectionValue}>
                    Departure: {new Date(plan.flightDetails.departureDate).toLocaleDateString()}
                  </Text>
                )}
                {plan.flightDetails.returnDate && (
                  <Text style={styles.sectionValue}>
                    Return: {new Date(plan.flightDetails.returnDate).toLocaleDateString()}
                  </Text>
                )}
                {plan.flightDetails.flightNumber && (
                  <Text style={styles.sectionSubtext}>
                    Flight: {plan.flightDetails.flightNumber} ({plan.flightDetails.airline})
                  </Text>
                )}
              </View>
            )}

            {plan.hotelBooking && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="bed" size={20} color="#007AFF" />
                  <Text style={styles.sectionTitle}>Hotel Booking</Text>
                </View>
                <Text style={styles.sectionValue}>{plan.hotelBooking.name}</Text>
                {plan.hotelBooking.address && (
                  <Text style={styles.sectionSubtext}>{plan.hotelBooking.address}</Text>
                )}
                {plan.hotelBooking.checkIn && (
                  <Text style={styles.sectionSubtext}>
                    Check-in: {new Date(plan.hotelBooking.checkIn).toLocaleDateString()}
                  </Text>
                )}
                {plan.hotelBooking.confirmationNumber && (
                  <Text style={styles.sectionSubtext}>
                    Confirmation: {plan.hotelBooking.confirmationNumber}
                  </Text>
                )}
              </View>
            )}

            {plan.airportPickup && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="car" size={20} color="#007AFF" />
                  <Text style={styles.sectionTitle}>Airport Pickup</Text>
                </View>
                {plan.airportPickup.date && (
                  <Text style={styles.sectionValue}>
                    {new Date(plan.airportPickup.date).toLocaleDateString()} at {plan.airportPickup.time}
                  </Text>
                )}
                {plan.airportPickup.driverName && (
                  <Text style={styles.sectionSubtext}>
                    Driver: {plan.airportPickup.driverName}
                  </Text>
                )}
                {plan.airportPickup.driverPhone && (
                  <Text style={styles.sectionSubtext}>
                    Phone: {plan.airportPickup.driverPhone}
                  </Text>
                )}
              </View>
            )}

            {plan.documents && plan.documents.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Travel Documents</Text>
                {plan.documents.map((doc: any) => (
                  <TouchableOpacity
                    key={doc.id}
                    style={styles.documentItem}
                    onPress={() => handleDownloadDocument(doc.url)}
                  >
                    <Ionicons name="document-text" size={20} color="#007AFF" />
                    <Text style={styles.documentName}>{doc.name}</Text>
                    <Ionicons name="download" size={20} color="#007AFF" />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ))
      ) : (
        <View style={styles.empty}>
          <Ionicons name="airplane-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No travel plans yet</Text>
          <Text style={styles.emptySubtext}>
            Request travel coordination for your active cases
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  requestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  requestButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  planCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  planTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  sectionValue: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  sectionSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 8,
    gap: 12,
  },
  documentName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  error: {
    color: '#ff3b30',
    fontSize: 16,
  },
});
