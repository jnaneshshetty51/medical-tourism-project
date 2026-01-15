/**
 * Admin App - Hospitals List Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { hospitalsService, Hospital, HospitalStatus } from '../../services/api/hospitals';
import { colors, spacing, typography, shadows } from '../../theme';

const STATUS_COLORS: Record<HospitalStatus, string> = {
  ACTIVE: colors.status.success,
  SUSPENDED: colors.status.error,
  INACTIVE: colors.text.tertiary,
  PENDING_APPROVAL: colors.status.warning,
};

export default function HospitalsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<HospitalStatus | 'ALL'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-hospitals', searchQuery, statusFilter],
    queryFn: () => hospitalsService.getAll({ search: searchQuery, status: statusFilter !== 'ALL' ? statusFilter : undefined }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderHospital = ({ item }: { item: Hospital }) => {
    const statusColor = STATUS_COLORS[item.status];
    const onboardingComplete = item.onboardingStatus === 'COMPLETED';
    const isLive = item.goLiveStatus === 'LIVE';

    return (
      <TouchableOpacity
        style={styles.hospitalCard}
        onPress={() => router.push(`/(pages)/hospitals/${item.id}`)}
      >
        <View style={styles.hospitalHeader}>
          <View style={styles.hospitalInfo}>
            <Text style={styles.hospitalName}>{item.name}</Text>
            <View style={styles.hospitalLocation}>
              <Ionicons name="location" size={14} color={colors.text.tertiary} />
              <Text style={styles.hospitalLocationText}>{item.city}, {item.country}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.onboardingStatus}>
          <Text style={styles.onboardingLabel}>Onboarding:</Text>
          <View style={styles.onboardingBadge}>
            <Ionicons
              name={onboardingComplete ? 'checkmark-circle' : 'time'}
              size={16}
              color={onboardingComplete ? colors.status.success : colors.status.warning}
            />
            <Text style={[styles.onboardingText, { color: onboardingComplete ? colors.status.success : colors.status.warning }]}>
              {item.onboardingStatus.replace(/_/g, ' ')}
            </Text>
          </View>
        </View>

        <View style={styles.verificationStatus}>
          <View style={styles.verificationItem}>
            <Ionicons
              name={item.kycStatus === 'APPROVED' ? 'checkmark-circle' : item.kycStatus === 'PENDING' ? 'time' : 'close-circle'}
              size={14}
              color={
                item.kycStatus === 'APPROVED' ? colors.status.success :
                item.kycStatus === 'PENDING' ? colors.status.warning :
                colors.status.error
              }
            />
            <Text style={styles.verificationLabel}>KYC</Text>
          </View>
          <View style={styles.verificationItem}>
            <Ionicons
              name={item.licenseStatus === 'VERIFIED' ? 'checkmark-circle' : item.licenseStatus === 'PENDING' ? 'time' : 'close-circle'}
              size={14}
              color={
                item.licenseStatus === 'VERIFIED' ? colors.status.success :
                item.licenseStatus === 'PENDING' ? colors.status.warning :
                colors.status.error
              }
            />
            <Text style={styles.verificationLabel}>License</Text>
          </View>
          <View style={styles.verificationItem}>
            <Ionicons
              name={item.mouStatus === 'APPROVED' ? 'checkmark-circle' : item.mouStatus === 'PENDING' ? 'time' : 'close-circle'}
              size={14}
              color={
                item.mouStatus === 'APPROVED' ? colors.status.success :
                item.mouStatus === 'PENDING' ? colors.status.warning :
                colors.status.error
              }
            />
            <Text style={styles.verificationLabel}>MoU</Text>
          </View>
          <View style={styles.verificationItem}>
            <Ionicons
              name={item.rateCardStatus === 'APPROVED' ? 'checkmark-circle' : item.rateCardStatus === 'PENDING' ? 'time' : 'close-circle'}
              size={14}
              color={
                item.rateCardStatus === 'APPROVED' ? colors.status.success :
                item.rateCardStatus === 'PENDING' ? colors.status.warning :
                colors.status.error
              }
            />
            <Text style={styles.verificationLabel}>Rate Card</Text>
          </View>
        </View>

        {isLive && (
          <View style={styles.goLiveBadge}>
            <Ionicons name="rocket" size={14} color={colors.status.success} />
            <Text style={styles.goLiveText}>LIVE</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.tertiary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search hospitals..."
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
        {(['ALL', 'ACTIVE', 'SUSPENDED', 'PENDING_APPROVAL'] as const).map((status) => (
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

      {/* Hospitals List */}
      <FlatList
        data={data?.hospitals || []}
        renderItem={renderHospital}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="business-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No hospitals found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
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
  hospitalCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  hospitalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.m,
  },
  hospitalInfo: {
    flex: 1,
  },
  hospitalName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  hospitalLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hospitalLocationText: {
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
  onboardingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.m,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  onboardingLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  onboardingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  onboardingText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'capitalize',
  },
  verificationStatus: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  verificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  verificationLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  goLiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: spacing.s,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.status.success + '20',
    gap: spacing.xs,
  },
  goLiveText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.success,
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
});
