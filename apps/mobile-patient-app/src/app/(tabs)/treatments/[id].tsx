/**
 * Patient App - Treatment Detail Screen
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { treatmentsService } from '@services/api/treatments';

export default function TreatmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data: treatment, isLoading, error } = useQuery({
    queryKey: ['treatment', id],
    queryFn: () => treatmentsService.getDetail(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Treatment Details' }} />
        <View style={styles.center}>
          <Text>Loading treatment details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !treatment) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Treatment Details' }} />
        <View style={styles.center}>
          <Text style={styles.error}>Error loading treatment details</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Stack.Screen options={{ title: treatment.name }} />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {treatment.imageUrl && (
          <Image source={{ uri: treatment.imageUrl }} style={styles.heroImage} />
        )}

        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{treatment.category}</Text>
            </View>
            <Text style={styles.title}>{treatment.name}</Text>
          </View>

          {/* Key Info Cards */}
          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <Ionicons name="time-outline" size={24} color="#007AFF" />
              <Text style={styles.infoLabel}>Recovery Time</Text>
              <Text style={styles.infoValue}>{treatment.recoveryTime || 'Varies'}</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons name="cash-outline" size={24} color="#007AFF" />
              <Text style={styles.infoLabel}>Estimated Cost</Text>
              <Text style={styles.infoValue}>
                {treatment.estimatedCost
                  ? `${treatment.estimatedCost.currency} ${treatment.estimatedCost.min / 1000}k - ${treatment.estimatedCost.max / 1000}k`
                  : 'Price on request'}
              </Text>
            </View>
          </View>

          {/* Procedure Overview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Procedure Overview</Text>
            <Text style={styles.sectionContent}>{treatment.procedureOverview || treatment.description}</Text>
          </View>

          {/* Hospitals Offering This Treatment */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Hospitals Offering This Treatment ({treatment.hospitals?.length || 0})
              </Text>
              {treatment.hospitals && treatment.hospitals.length > 0 && (
                <TouchableOpacity
                  onPress={() => router.push(`/(tabs)/treatments/${id}/hospitals`)}
                >
                  <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
              )}
            </View>

            {treatment.hospitals && treatment.hospitals.length > 0 ? (
              <View style={styles.hospitalsList}>
                {treatment.hospitals.slice(0, 3).map((hospital) => (
                  <TouchableOpacity
                    key={hospital.id}
                    style={styles.hospitalCard}
                    onPress={() => router.push(`/(tabs)/hospitals/${hospital.id}`)}
                  >
                    {hospital.imageUrl && (
                      <Image source={{ uri: hospital.imageUrl }} style={styles.hospitalImage} />
                    )}
                    <View style={styles.hospitalInfo}>
                      <Text style={styles.hospitalName}>{hospital.name}</Text>
                      <View style={styles.hospitalMeta}>
                        <Ionicons name="location" size={14} color="#666" />
                        <Text style={styles.hospitalLocation}>{hospital.location}</Text>
                      </View>
                      <View style={styles.hospitalRating}>
                        <Ionicons name="star" size={14} color="#FFB800" />
                        <Text style={styles.ratingText}>{hospital.rating.toFixed(1)}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#999" />
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No hospitals found</Text>
              </View>
            )}
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => router.push(`/(tabs)/treatments/${id}/hospitals`)}
          >
            <Text style={styles.continueButtonText}>View All Hospitals</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  heroImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284c7',
    textTransform: 'capitalize',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  sectionContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4b5563',
  },
  hospitalsList: {
    gap: 12,
  },
  hospitalCard: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  hospitalImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  hospitalInfo: {
    flex: 1,
  },
  hospitalName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  hospitalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  hospitalLocation: {
    fontSize: 13,
    color: '#666',
  },
  hospitalRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#999',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    color: '#FF3B30',
    fontSize: 16,
  },
});
