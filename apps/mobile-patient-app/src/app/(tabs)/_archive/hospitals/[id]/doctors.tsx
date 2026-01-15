/**
 * Patient App - Doctor Selection Screen (Filtered by Hospital)
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doctorsDiscoveryService } from '@services/api/doctors-discovery';

export default function DoctorSelectionScreen() {
  const { id: hospitalId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { data: doctors, isLoading, error, refetch } = useQuery({
    queryKey: ['doctors-by-hospital', hospitalId],
    queryFn: () => doctorsDiscoveryService.browse({ hospitalId: hospitalId! }),
    enabled: !!hospitalId,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderDoctorItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.doctorCard}
      onPress={() => router.push(`/(tabs)/doctors/${item.id}?hospitalId=${hospitalId}`)}
      activeOpacity={0.7}
    >
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.doctorImage} />
      ) : (
        <View style={[styles.doctorImage, styles.doctorImagePlaceholder]}>
          <Ionicons name="person" size={32} color="#9CA3AF" />
        </View>
      )}

      <View style={styles.doctorContent}>
        <View style={styles.doctorHeader}>
          <View style={styles.doctorInfo}>
            <Text style={styles.doctorName}>{item.name}</Text>
            <Text style={styles.doctorSpecialty}>{item.specialty}</Text>
            <Text style={styles.doctorHospital}>{item.hospitalName}</Text>
          </View>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFB800" />
            <Text style={styles.ratingText}>{item.rating?.toFixed(1) || 'N/A'}</Text>
          </View>
        </View>

        {item.bio && (
          <Text style={styles.doctorBio} numberOfLines={2}>
            {item.bio}
          </Text>
        )}

        <View style={styles.doctorFooter}>
          <View style={styles.doctorMeta}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.doctorMetaText}>{item.experience} years experience</Text>
          </View>
          {item.languages && item.languages.length > 0 && (
            <View style={styles.doctorMeta}>
              <Ionicons name="language-outline" size={14} color="#666" />
              <Text style={styles.doctorMetaText}>{item.languages.slice(0, 2).join(', ')}</Text>
              {item.languages.length > 2 && (
                <Text style={styles.doctorMetaText}> +{item.languages.length - 2}</Text>
              )}
            </View>
          )}
        </View>

        {item.expertise && item.expertise.length > 0 && (
          <View style={styles.expertiseRow}>
            {item.expertise.slice(0, 3).map((exp: string, index: number) => (
              <View key={index} style={styles.expertiseChip}>
                <Text style={styles.expertiseText}>{exp}</Text>
              </View>
            ))}
            {item.expertise.length > 3 && (
              <Text style={styles.moreExpertise}>+{item.expertise.length - 3}</Text>
            )}
          </View>
        )}

        <View style={styles.availabilityBadge}>
          <View style={[styles.availabilityDot, { backgroundColor: item.isAvailable ? '#34C759' : '#FF9500' }]} />
          <Text style={styles.availabilityText}>
            {item.isAvailable ? 'Available for consultation' : 'Limited availability'}
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#999" style={styles.chevron} />
    </TouchableOpacity>
  );

  if (isLoading && !doctors) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Select Doctor' }} />
        <View style={styles.center}>
          <Text>Loading doctors...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Select Doctor' }} />
        <View style={styles.center}>
          <Text style={styles.error}>Error loading doctors</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Stack.Screen options={{ title: 'Select Doctor' }} />

      <FlatList
        data={doctors || []}
        renderItem={renderDoctorItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="medical-outline" size={64} color="#ccc" />
            <Text style={styles.emptyStateText}>No doctors found</Text>
            <Text style={styles.emptyStateSubtext}>
              Check back later or try a different hospital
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
  doctorCard: {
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
  doctorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 12,
    backgroundColor: '#e5e5e5',
  },
  doctorImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  doctorContent: {
    flex: 1,
  },
  doctorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 2,
  },
  doctorHospital: {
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
  doctorBio: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  doctorFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  doctorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  doctorMetaText: {
    fontSize: 12,
    color: '#666',
  },
  expertiseRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  expertiseChip: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  expertiseText: {
    fontSize: 11,
    color: '#0284c7',
    fontWeight: '500',
  },
  moreExpertise: {
    fontSize: 11,
    color: '#666',
  },
  availabilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  availabilityText: {
    fontSize: 12,
    color: '#666',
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
