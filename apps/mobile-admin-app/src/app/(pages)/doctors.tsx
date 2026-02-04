/**
 * Admin App - Doctors List Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { doctorsService, Doctor, DoctorStatus } from '../../services/api/doctors';
import { colors, spacing, typography, shadows } from '../../theme';

const STATUS_COLORS: Record<DoctorStatus, string> = {
  ACTIVE: colors.status.success,
  INACTIVE: colors.text.tertiary,
  SUSPENDED: colors.status.error,
};

export default function DoctorsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DoctorStatus | 'ALL'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-doctors', searchQuery, statusFilter],
    queryFn: () => doctorsService.getAll({ search: searchQuery, status: statusFilter !== 'ALL' ? statusFilter : undefined }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderDoctor = ({ item }: { item: Doctor }) => {
    const statusColor = STATUS_COLORS[item.status];
    const licenseVerified = item.licenseStatus === 'VERIFIED';

    return (
      <TouchableOpacity
        style={styles.doctorCard}
        onPress={() => router.push(`/(pages)/doctors/${item.id}`)}
      >
        <View style={styles.doctorHeader}>
          <View style={styles.doctorInfo}>
            <Text style={styles.doctorName}>
              {item.firstName} {item.lastName}
            </Text>
            <View style={styles.doctorSpecialization}>
              <Ionicons name="medical" size={14} color={colors.text.tertiary} />
              <Text style={styles.specializationText}>{item.specialization}</Text>
            </View>
            <View style={styles.hospitalInfo}>
              <Ionicons name="business" size={14} color={colors.text.tertiary} />
              <Text style={styles.hospitalText}>{item.hospitalName}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.credentialsRow}>
          <View style={styles.credentialItem}>
            <Ionicons
              name={licenseVerified ? 'checkmark-circle' : item.licenseStatus === 'PENDING' ? 'time' : 'close-circle'}
              size={14}
              color={
                licenseVerified ? colors.status.success :
                  item.licenseStatus === 'PENDING' ? colors.status.warning :
                    colors.status.error
              }
            />
            <Text style={styles.credentialLabel}>License</Text>
          </View>
          <View style={styles.credentialItem}>
            <Ionicons name="school" size={14} color={colors.text.secondary} />
            <Text style={styles.credentialLabel}>{item.credentials.length} Credentials</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Doctors</Text>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.tertiary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search doctors..."
          placeholderTextColor={colors.text.tertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Status Filters */}
      <View style={styles.filtersContainer}>
        {(['ALL', 'ACTIVE', 'INACTIVE', 'SUSPENDED'] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterButton,
              statusFilter === status && styles.filterButtonActive,
            ]}
            onPress={() => setStatusFilter(status)}
          >
            <Text
              style={[
                styles.filterText,
                statusFilter === status && styles.filterTextActive,
              ]}
            >
              {status.replace(/_/g, ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Doctors List */}
      <FlatList
        data={data?.doctors || []}
        renderItem={renderDoctor}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="person-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No doctors found</Text>
          </View>
        }
      />

      {/* Create Doctor Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(pages)/doctors/new/edit')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.m,
    paddingTop: spacing.l, // Extra padding for status bar if needed
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    marginRight: spacing.m,
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    paddingHorizontal: spacing.m,
    margin: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  searchIcon: {
    marginRight: spacing.s,
  },
  searchInput: {
    flex: 1,
    height: 44,
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.m,
    gap: spacing.s,
    marginBottom: spacing.s,
  },
  filterButton: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterTextActive: {
    color: colors.text.inverse,
  },
  list: {
    padding: spacing.m,
  },
  doctorCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  doctorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.m,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  doctorSpecialization: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  specializationText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  hospitalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hospitalText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  statusBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  credentialsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: spacing.m,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  credentialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  credentialLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    marginTop: spacing.m,
  },
  fab: {
    position: 'absolute',
    right: spacing.m,
    bottom: spacing.m,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
    elevation: 8,
  },
});
