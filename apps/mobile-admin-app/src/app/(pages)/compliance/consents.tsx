/**
 * Admin App - Consent Logs Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { complianceService, ConsentLog, ConsentType } from '../../../services/api/compliance';
import { colors, spacing, typography, shadows } from '../../../theme';

const CONSENT_TYPES: Array<{ value: ConsentType; label: string; icon: string }> = [
  { value: 'MEDICAL_DISCLAIMER', label: 'Medical', icon: 'medical' },
  { value: 'NO_GUARANTEE', label: 'No Guarantee', icon: 'warning' },
  { value: 'DATA_PRIVACY', label: 'Data Privacy', icon: 'shield-checkmark' },
  { value: 'TERMS_OF_SERVICE', label: 'Terms', icon: 'document-text' },
  { value: 'TREATMENT_CONSENT', label: 'Treatment', icon: 'checkmark-circle' },
];

export default function ConsentLogsScreen() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<ConsentType | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'ACCEPTED' | 'REVOKED' | 'PENDING'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-consent-logs', selectedType, selectedStatus, searchQuery],
    queryFn: () => complianceService.getConsentLogs({
      consentType: selectedType !== 'ALL' ? selectedType : undefined,
      status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
    }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getConsentIcon = (type: ConsentType) => {
    const consentType = CONSENT_TYPES.find(t => t.value === type);
    return consentType?.icon || 'document';
  };

  const renderConsentLog = ({ item }: { item: ConsentLog }) => {
    const statusColor = item.status === 'ACCEPTED' ? colors.status.success :
      item.status === 'REVOKED' ? colors.status.error :
      colors.status.warning;

    return (
      <TouchableOpacity
        style={styles.consentCard}
        onPress={() => router.push(`/(pages)/compliance/consents/${item.id}` as any)}
      >
        <View style={styles.consentHeader}>
          <View style={[styles.consentIcon, { backgroundColor: colors.primary.DEFAULT + '20' }]}>
            <Ionicons name={getConsentIcon(item.consentType) as any} size={20} color={colors.primary.DEFAULT} />
          </View>
          <View style={styles.consentInfo}>
            <Text style={styles.consentType}>{item.consentType.replace(/_/g, ' ')}</Text>
            <Text style={styles.patientId}>Patient: {item.patientAnonymizedId}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.consentMeta}>
          {item.acceptedAt && (
            <View style={styles.metaItem}>
              <Ionicons name="checkmark-circle" size={14} color={colors.text.tertiary} />
              <Text style={styles.metaText}>
                Accepted: {new Date(item.acceptedAt).toLocaleDateString()}
              </Text>
            </View>
          )}
          {item.revokedAt && (
            <View style={styles.metaItem}>
              <Ionicons name="close-circle" size={14} color={colors.status.error} />
              <Text style={styles.metaText}>
                Revoked: {new Date(item.revokedAt).toLocaleDateString()}
              </Text>
            </View>
          )}
          <View style={styles.metaItem}>
            <Ionicons name="document" size={14} color={colors.text.tertiary} />
            <Text style={styles.metaText}>Version: {item.version}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.tertiary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by patient ID..."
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

      {/* Type Filters */}
      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Consent Type:</Text>
        <View style={styles.filtersRow}>
          <TouchableOpacity
            style={[styles.filterChip, selectedType === 'ALL' && styles.filterChipActive]}
            onPress={() => setSelectedType('ALL')}
          >
            <Text style={[styles.filterChipText, selectedType === 'ALL' && styles.filterChipTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          {CONSENT_TYPES.map((type) => (
            <TouchableOpacity
              key={type.value}
              style={[styles.filterChip, selectedType === type.value && styles.filterChipActive]}
              onPress={() => setSelectedType(type.value)}
            >
              <Ionicons
                name={type.icon as any}
                size={14}
                color={selectedType === type.value ? colors.text.inverse : colors.text.secondary}
              />
              <Text style={[styles.filterChipText, selectedType === type.value && styles.filterChipTextActive]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Status Filters */}
      <View style={styles.statusFiltersContainer}>
        {(['ALL', 'ACCEPTED', 'REVOKED', 'PENDING'] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusFilterButton,
              selectedStatus === status && styles.statusFilterButtonActive,
            ]}
            onPress={() => setSelectedStatus(status)}
          >
            <Text
              style={[
                styles.statusFilterText,
                selectedStatus === status && styles.statusFilterTextActive,
              ]}
            >
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Consent Logs List */}
      <FlatList
        data={data?.logs || []}
        renderItem={renderConsentLog}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No consent logs found</Text>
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
    paddingHorizontal: spacing.m,
    marginBottom: spacing.s,
  },
  filterLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  filtersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.xs,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  filterChipText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterChipTextActive: {
    color: colors.text.inverse,
  },
  statusFiltersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.m,
    gap: spacing.s,
    marginBottom: spacing.s,
  },
  statusFilterButton: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  statusFilterButtonActive: {
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
  },
  statusFilterText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'uppercase',
  },
  statusFilterTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.bold,
  },
  list: {
    padding: spacing.m,
  },
  consentCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  consentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  consentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  consentInfo: {
    flex: 1,
  },
  consentType: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textTransform: 'capitalize',
  },
  patientId: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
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
  consentMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.m,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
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
});
