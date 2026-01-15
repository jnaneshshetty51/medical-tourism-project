/**
 * Patient App - Hospital Selection Screen (Filtered by Treatment)
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { hospitalsDiscoveryService } from '@services/api/hospitals-discovery';

export default function HospitalSelectionScreen() {
  const { id: treatmentId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { data: hospitals, isLoading, error, refetch } = useQuery({
    queryKey: ['hospitals-by-treatment', treatmentId],
    queryFn: () => hospitalsDiscoveryService.getByTreatment(treatmentId!),
    enabled: !!treatmentId,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderHospitalItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.hospitalCard}
      onPress={() => router.push(`/(tabs)/hospitals/${item.id}?treatmentId=${treatmentId}`)}
      activeOpacity={0.7}
    >
      {item.imageUrl && (
        <Image source={{ uri: item.imageUrl }} style={styles.hospitalImage} />
      )}
      <View style={styles.hospitalContent}>
        <View style={styles.hospitalHeader}>
          <View style={styles.hospitalInfo}>
            <Text style={styles.hospitalName}>{item.name}</Text>
            <View style={styles.hospitalLocation}>
              <Ionicons name="location" size={14} color="#666" />
              <Text style={styles.locationText}>{item.location}</Text>
            </View>
          </View>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFB800" />
            <Text style={styles.ratingText}>{item.rating?.toFixed(1) || 'N/A'}</Text>
          </View>
        </View>

        {item.description && (
          <Text style={styles.hospitalDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <View style={styles.hospitalFooter}>
          {item.accreditations && item.accreditations.length > 0 && (
            <View style={styles.accreditationsRow}>
              {item.accreditations.slice(0, 2).map((acc: string, index: number) => (
                <View key={index} style={styles.accreditationBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#007AFF" />
                  <Text style={styles.accreditationText}>{acc}</Text>
                </View>
              ))}
              {item.accreditations.length > 2 && (
                <Text style={styles.moreAccreditations}>+{item.accreditations.length - 2} more</Text>
              )}
            </View>
          )}

          {item.successRate !== undefined && (
            <View style={styles.successRateBadge}>
              <Ionicons name="trending-up" size={14} color="#34C759" />
              <Text style={styles.successRateText}>{item.successRate}% Success Rate</Text>
            </View>
          )}
        </View>

        <View style={styles.hospitalStats}>
          {item.stats && (
            <>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{item.stats.beds}+</Text>
                <Text style={styles.statLabel}>Beds</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{item.stats.specialties}+</Text>
                <Text style={styles.statLabel}>Specialties</Text>
              </View>
              {item.reviewsCount !== undefined && (
                <>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{item.reviewsCount}</Text>
                    <Text style={styles.statLabel}>Reviews</Text>
                  </View>
                </>
              )}
            </>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#999" style={styles.chevron} />
    </TouchableOpacity>
  );

  if (isLoading && !hospitals) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Select Hospital' }} />
        <View style={styles.center}>
          <Text>Loading hospitals...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Select Hospital' }} />
        <View style={styles.center}>
          <Text style={styles.error}>Error loading hospitals</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Stack.Screen options={{ title: 'Select Hospital' }} />

      <FlatList
        data={hospitals || []}
        renderItem={renderHospitalItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="business-outline" size={64} color="#ccc" />
            <Text style={styles.emptyStateText}>No hospitals found</Text>
            <Text style={styles.emptyStateSubtext}>
              Try selecting a different treatment or check back later
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  list: {
    padding: 20,
  },
  hospitalCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  hospitalImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#e5e5e5',
  },
  hospitalContent: {
    flex: 1,
  },
  hospitalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  hospitalInfo: {
    flex: 1,
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  hospitalLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    color: '#666',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff7ed',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  hospitalDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  hospitalFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  accreditationsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  accreditationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  accreditationText: {
    fontSize: 11,
    color: '#007AFF',
    fontWeight: '500',
  },
  moreAccreditations: {
    fontSize: 11,
    color: '#666',
  },
  successRateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  successRateText: {
    fontSize: 11,
    color: '#16a34a',
    fontWeight: '600',
  },
  hospitalStats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e5e5',
  },
  chevron: {
    marginLeft: 8,
    alignSelf: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    color: '#FF3B30',
    fontSize: 16,
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
