/**
 * Admin App - Partners Screen (Super Admin)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { partnersService, Partner, PartnerStatus, PartnerType } from '../../services/api/partners';
import { colors, spacing, typography, shadows } from '../../theme';

const STATUS_COLORS: Record<PartnerStatus, string> = {
  ACTIVE: colors.status.success,
  SUSPENDED: colors.status.error,
  INACTIVE: colors.text.tertiary,
  PENDING_APPROVAL: colors.status.warning,
};

const TYPE_LABELS: Record<PartnerType, string> = {
  TRAVEL: 'Travel',
  INSURANCE: 'Insurance',
  LOGISTICS: 'Logistics',
  MARKETING: 'Marketing',
  OTHER: 'Other',
};

export default function PartnersScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PartnerStatus | 'ALL'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-partners', { search: searchQuery, status: statusFilter }],
    queryFn: () =>
      partnersService.getAll({
        search: searchQuery || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
      }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderPartner = ({ item }: { item: Partner }) => {
    const statusColor = STATUS_COLORS[item.status];

    return (
      <TouchableOpacity
        style={styles.partnerCard}
        onPress={() => router.push(`/(pages)/partners/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.partnerHeader}>
          <View style={styles.partnerInfo}>
            <Text style={styles.partnerName}>{item.name}</Text>
            <Text style={styles.partnerType}>{TYPE_LABELS[item.type]}</Text>
            <Text style={styles.partnerLocation}>
              <Ionicons name="location" size={12} color={colors.text.tertiary} /> {item.city}, {item.country}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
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
              name={item.goLiveStatus === 'LIVE' ? 'rocket' : item.goLiveStatus === 'APPROVED' ? 'checkmark-circle' : 'time'}
              size={14}
              color={
                item.goLiveStatus === 'LIVE' ? colors.status.success :
                item.goLiveStatus === 'APPROVED' ? colors.status.info :
                colors.status.warning
              }
            />
            <Text style={styles.verificationLabel}>Go-Live</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading partners...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.errorText}>Error loading partners</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search partners..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.text.tertiary}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Status Filters */}
      <View style={styles.filterContainer}>
        {(['ALL', 'PENDING_APPROVAL', 'ACTIVE', 'SUSPENDED'] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterChip,
              statusFilter === status && styles.filterChipActive,
            ]}
            onPress={() => setStatusFilter(status)}
          >
            <Text
              style={[
                styles.filterChipText,
                statusFilter === status && styles.filterChipTextActive,
              ]}
            >
              {status === 'ALL' ? 'All' : status.replace(/_/g, ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Partners List */}
      <FlatList
        data={data?.partners || []}
        renderItem={renderPartner}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="business-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No partners found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    margin: spacing.base,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT + '20',
    borderColor: colors.primary.DEFAULT,
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  listContent: {
    padding: spacing.base,
  },
  partnerCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  partnerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  partnerType: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  partnerLocation: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  verificationStatus: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.sm,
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
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
});
