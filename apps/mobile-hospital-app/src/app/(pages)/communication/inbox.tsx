/**
 * Hospital App - Unified Inbox Screen
 * Communication & Escalation Center - Unified Inbox
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { escalationsService, Escalation, EscalationType, EscalationSeverity, EscalationStatus } from '../../../services/api/escalations';
import { colors, spacing, typography, shadows } from '@/theme';

const ESCALATION_TYPES: { value: EscalationType | 'ALL'; label: string; icon: string; color: string }[] = [
  { value: 'ALL', label: 'All', icon: 'mail-outline', color: colors.primary.DEFAULT },
  { value: 'PATIENT_ESCALATION', label: 'Patient Escalations', icon: 'person-outline', color: colors.status.error },
  { value: 'HOSPITAL_ISSUE', label: 'Hospital Issues', icon: 'business-outline', color: colors.status.warning },
  { value: 'DOCTOR_CLARIFICATION', label: 'Doctor Clarifications', icon: 'medical-outline', color: colors.status.info },
  { value: 'INTERNAL_NOTE', label: 'Internal Notes', icon: 'document-text-outline', color: colors.status.success },
];

const SEVERITY_COLORS: Record<EscalationSeverity, string> = {
  LOW: colors.status.success,
  MEDIUM: colors.status.warning,
  HIGH: colors.status.error,
  CRITICAL: colors.status.error,
};

const STATUS_COLORS: Record<EscalationStatus, string> = {
  OPEN: colors.status.error,
  IN_PROGRESS: colors.status.warning,
  RESOLVED: colors.status.success,
  CLOSED: colors.gray[400],
};

export default function UnifiedInboxScreen() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<EscalationType | 'ALL'>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<EscalationSeverity | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<EscalationStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const filters = {
    type: selectedType !== 'ALL' ? selectedType : undefined,
    severity: selectedSeverity !== 'ALL' ? selectedSeverity : undefined,
    status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
    search: searchQuery || undefined,
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['escalations', filters],
    queryFn: () => escalationsService.getAll(filters),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getSeverityColor = (severity: EscalationSeverity) => SEVERITY_COLORS[severity];
  const getStatusColor = (status: EscalationStatus) => STATUS_COLORS[status];

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getSlaStatus = (escalation: Escalation) => {
    if (!escalation.slaDeadline) return null;
    const deadline = new Date(escalation.slaDeadline);
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMs < 0) return { status: 'BREACHED', text: 'SLA Breached', color: colors.status.error };
    if (diffHours < 2) return { status: 'AT_RISK', text: `${diffHours}h left`, color: colors.status.warning };
    return { status: 'ON_TIME', text: `${Math.floor(diffHours / 24)}d left`, color: colors.status.success };
  };

  const renderEscalationItem = ({ item }: { item: Escalation }) => {
    const typeInfo = ESCALATION_TYPES.find((t) => t.value === item.type) || ESCALATION_TYPES[0];
    const slaInfo = getSlaStatus(item);

    return (
      <TouchableOpacity
        style={styles.escalationCard}
        onPress={() => router.push(`/(pages)/communication/escalations/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.escalationHeader}>
          <View style={[styles.typeBadge, { backgroundColor: typeInfo.color + '20' }]}>
            <Ionicons name={typeInfo.icon as any} size={16} color={typeInfo.color} />
            <Text style={[styles.typeText, { color: typeInfo.color }]}>{typeInfo.label}</Text>
          </View>
          <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(item.severity) + '20' }]}>
            <View style={[styles.severityDot, { backgroundColor: getSeverityColor(item.severity) }]} />
            <Text style={[styles.severityText, { color: getSeverityColor(item.severity) }]}>
              {item.severity}
            </Text>
          </View>
        </View>

        <Text style={styles.escalationTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <Text style={styles.escalationDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.escalationFooter}>
          <View style={styles.footerLeft}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
              <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                {item.status.replace('_', ' ')}
              </Text>
            </View>
            {slaInfo && (
              <View style={[styles.slaBadge, { backgroundColor: slaInfo.color + '20' }]}>
                <Ionicons name="time-outline" size={12} color={slaInfo.color} />
                <Text style={[styles.slaText, { color: slaInfo.color }]}>{slaInfo.text}</Text>
              </View>
            )}
          </View>
          <Text style={styles.timeText}>{formatTimeAgo(item.updatedAt)}</Text>
        </View>

        {item.assignedTo && (
          <View style={styles.assignedTo}>
            <Ionicons name="person-outline" size={14} color={colors.text.secondary} />
            <Text style={styles.assignedToText}>Assigned to {item.assignedTo.name}</Text>
          </View>
        )}

        {item.tags && item.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {item.tags.slice(0, 3).map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {item.tags.length > 3 && (
              <Text style={styles.moreTagsText}>+{item.tags.length - 3}</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading escalations...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading escalations</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Unified Inbox</Text>
          {data && (
            <Text style={styles.headerSubtitle}>
              {data.total} total • {data.unread} unread
            </Text>
          )}
        </View>
        <TouchableOpacity onPress={() => router.push('/(pages)/communication/escalations/create')}>
          <Ionicons name="add-circle" size={28} color={colors.primary.DEFAULT} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search escalations..."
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

      {/* Type Filter */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          data={ESCALATION_TYPES}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedType === item.value && styles.filterChipActive,
                { borderColor: item.color },
              ]}
              onPress={() => setSelectedType(item.value)}
            >
              <Ionicons
                name={item.icon as any}
                size={16}
                color={selectedType === item.value ? item.color : colors.text.secondary}
              />
              <Text
                style={[
                  styles.filterChipText,
                  selectedType === item.value && { color: item.color },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Severity & Status Filters */}
      <View style={styles.secondaryFilters}>
        <TouchableOpacity
          style={[
            styles.secondaryFilterChip,
            selectedSeverity !== 'ALL' && styles.secondaryFilterChipActive,
          ]}
          onPress={() => {
            const severities: (EscalationSeverity | 'ALL')[] = ['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
            const currentIndex = severities.indexOf(selectedSeverity);
            setSelectedSeverity(severities[(currentIndex + 1) % severities.length]);
          }}
        >
          <Text style={styles.secondaryFilterText}>
            Severity: {selectedSeverity}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.secondaryFilterChip,
            selectedStatus !== 'ALL' && styles.secondaryFilterChipActive,
          ]}
          onPress={() => {
            const statuses: (EscalationStatus | 'ALL')[] = ['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
            const currentIndex = statuses.indexOf(selectedStatus);
            setSelectedStatus(statuses[(currentIndex + 1) % statuses.length]);
          }}
        >
          <Text style={styles.secondaryFilterText}>
            Status: {selectedStatus.replace('_', ' ')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Escalations List */}
      <FlatList
        data={data?.escalations || []}
        renderItem={renderEscalationItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name={searchQuery ? 'search-outline' : 'mail-outline'}
              size={64}
              color={colors.gray[300]}
            />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No escalations found' : 'No escalations yet'}
            </Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  filterContainer: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    paddingVertical: spacing.sm,
  },
  filterList: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.background.secondary,
    gap: spacing.xs,
    marginRight: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT + '10',
    borderWidth: 2,
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  secondaryFilters: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  secondaryFilterChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    alignItems: 'center',
  },
  secondaryFilterChipActive: {
    backgroundColor: colors.primary.DEFAULT + '10',
    borderColor: colors.primary.DEFAULT,
  },
  secondaryFilterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  listContent: {
    padding: spacing.base,
  },
  escalationCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  escalationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    gap: spacing.xs,
  },
  typeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    gap: spacing.xs,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  severityText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  escalationTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  escalationDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },
  escalationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    gap: spacing.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'capitalize',
  },
  slaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    gap: spacing.xs,
  },
  slaText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
  timeText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  assignedTo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  assignedToText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
  },
  tagText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  moreTagsText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    marginTop: spacing.base,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
