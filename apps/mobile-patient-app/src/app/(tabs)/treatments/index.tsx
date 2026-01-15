/**
 * Patient App - Browse Treatments Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { treatmentsService, TreatmentCategory } from '@services/api/treatments';

const TREATMENT_CATEGORIES: TreatmentCategory[] = [
  { id: 'cosmetic', name: 'Cosmetic' },
  { id: 'orthopedic', name: 'Orthopedic' },
  { id: 'cardiac', name: 'Cardiac' },
  { id: 'fertility', name: 'Fertility' },
  { id: 'dental', name: 'Dental' },
  { id: 'oncology', name: 'Oncology' },
];

const CATEGORY_ICONS: Record<string, string> = {
  cosmetic: 'sparkles',
  orthopedic: 'medical',
  cardiac: 'heart',
  fertility: 'flower',
  dental: 'happy',
  oncology: 'bandage',
};

export default function BrowseTreatmentsScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [refreshing, setRefreshing] = useState(false);

  const { data: treatments, isLoading, error, refetch } = useQuery({
    queryKey: ['treatments', selectedCategory],
    queryFn: () => treatmentsService.browse(selectedCategory),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderCategoryItem = ({ item }: { item: TreatmentCategory }) => {
    const isSelected = selectedCategory === item.id;
    const iconName = CATEGORY_ICONS[item.id] || 'medical';

    return (
      <TouchableOpacity
        style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
        onPress={() => setSelectedCategory(isSelected ? undefined : item.id)}
      >
        <Ionicons
          name={iconName as any}
          size={18}
          color={isSelected ? '#fff' : '#007AFF'}
          style={styles.categoryIcon}
        />
        <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderTreatmentItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.treatmentCard}
      onPress={() => router.push(`/(tabs)/treatments/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.treatmentHeader}>
        <View style={styles.treatmentInfo}>
          <Text style={styles.treatmentName}>{item.name}</Text>
          <Text style={styles.treatmentCategory}>{item.category}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </View>

      {item.description && (
        <Text style={styles.treatmentDescription} numberOfLines={2}>
          {item.description}
        </Text>
      )}

      <View style={styles.treatmentFooter}>
        <View style={styles.treatmentStat}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.treatmentStatText}>{item.recoveryTime || 'N/A'}</Text>
        </View>
        <View style={styles.treatmentStat}>
          <Ionicons name="cash-outline" size={16} color="#666" />
          <Text style={styles.treatmentStatText}>
            {item.estimatedCost
              ? `${item.estimatedCost.currency} ${item.estimatedCost.min / 1000}k - ${item.estimatedCost.max / 1000}k`
              : 'Price on request'}
          </Text>
        </View>
        <View style={styles.treatmentStat}>
          <Ionicons name="business-outline" size={16} color="#666" />
          <Text style={styles.treatmentStatText}>
            {item.hospitalsCount || 0} {item.hospitalsCount === 1 ? 'Hospital' : 'Hospitals'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading && !treatments) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text>Loading treatments...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.error}>Error loading treatments</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Browse Treatments</Text>
        <Text style={styles.subtitle}>Discover medical procedures and find the right care</Text>
      </View>

      <View style={styles.categoriesContainer}>
        <FlatList
          data={TREATMENT_CATEGORIES}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      <FlatList
        data={treatments || []}
        renderItem={renderTreatmentItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.treatmentsList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="medical-outline" size={64} color="#ccc" />
            <Text style={styles.emptyStateText}>No treatments found</Text>
            <Text style={styles.emptyStateSubtext}>
              Try selecting a different category or check back later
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
  header: {
    padding: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  categoriesContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  categoriesList: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  categoryIcon: {
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  categoryTextSelected: {
    color: '#fff',
  },
  treatmentsList: {
    padding: 20,
  },
  treatmentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  treatmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  treatmentInfo: {
    flex: 1,
  },
  treatmentName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  treatmentCategory: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  treatmentDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  treatmentFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  treatmentStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  treatmentStatText: {
    fontSize: 13,
    color: '#666',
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
