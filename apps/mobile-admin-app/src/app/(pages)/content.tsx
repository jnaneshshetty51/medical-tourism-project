/**
 * Admin App - Content Management Master View
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { contentService, ContentItem, ContentType, ContentStatus } from '../../services/api/content';
import { colors, spacing, typography, shadows } from '../../theme';

const CONTENT_TYPES: Array<{ value: ContentType; label: string; icon: string }> = [
  { value: 'TREATMENT', label: 'Treatments', icon: 'medical' },
  { value: 'HOSPITAL_PROFILE', label: 'Hospital Profiles', icon: 'business' },
  { value: 'DOCTOR_PROFILE', label: 'Doctor Profiles', icon: 'person' },
  { value: 'FAQ', label: 'FAQs', icon: 'help-circle' },
  { value: 'DISCLAIMER', label: 'Disclaimers', icon: 'document-text' },
];

const STATUS_COLORS: Record<ContentStatus, string> = {
  DRAFT: colors.text.tertiary,
  REVIEW: colors.status.warning,
  APPROVED: colors.status.info,
  PUBLISHED: colors.status.success,
  REJECTED: colors.status.error,
};

export default function ContentScreen() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<ContentType | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<ContentStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-content', selectedType, selectedStatus, searchQuery],
    queryFn: () => contentService.getAll({
      type: selectedType !== 'ALL' ? selectedType : undefined,
      status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
      search: searchQuery,
    }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getContentIcon = (type: ContentType) => {
    const contentType = CONTENT_TYPES.find(t => t.value === type);
    return contentType?.icon || 'document';
  };

  const renderContentItem = ({ item }: { item: ContentItem }) => {
    const statusColor = STATUS_COLORS[item.status];
    const canPublish = item.status === 'APPROVED';
    const canReview = item.status === 'REVIEW';
    const isPublished = item.status === 'PUBLISHED';

    return (
      <TouchableOpacity
        style={styles.contentCard}
        onPress={() => router.push(`/(pages)/content/${item.type}/${item.id}`)}
      >
        <View style={styles.contentHeader}>
          <View style={styles.contentInfo}>
            <View style={[styles.contentIcon, { backgroundColor: colors.primary.DEFAULT + '20' }]}>
              <Ionicons name={getContentIcon(item.type) as any} size={20} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.contentDetails}>
              <Text style={styles.contentTitle}>{item.title}</Text>
              <Text style={styles.contentType}>{item.type.replace(/_/g, ' ')}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.contentMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="person" size={14} color={colors.text.tertiary} />
            <Text style={styles.metaText}>Created by {item.createdBy}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time" size={14} color={colors.text.tertiary} />
            <Text style={styles.metaText}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
          {item.reviewedBy && (
            <View style={styles.metaItem}>
              <Ionicons name="checkmark-circle" size={14} color={colors.text.tertiary} />
              <Text style={styles.metaText}>Reviewed by {item.reviewedBy}</Text>
            </View>
          )}
        </View>

        {item.rejectionReason && (
          <View style={styles.rejectionBox}>
            <Ionicons name="alert-circle" size={16} color={colors.status.error} />
            <Text style={styles.rejectionText}>{item.rejectionReason}</Text>
          </View>
        )}

        <View style={styles.contentActions}>
          {canReview && (
            <TouchableOpacity
              style={[styles.actionButton, styles.reviewButton]}
              onPress={(e) => {
                e.stopPropagation();
                router.push(`/(pages)/content/${item.type}/${item.id}?action=review`);
              }}
            >
              <Ionicons name="eye" size={16} color={colors.text.inverse} />
              <Text style={styles.actionButtonText}>Review</Text>
            </TouchableOpacity>
          )}
          {canPublish && (
            <TouchableOpacity
              style={[styles.actionButton, styles.publishButton]}
              onPress={(e) => {
                e.stopPropagation();
                router.push(`/(pages)/content/${item.type}/${item.id}?action=publish`);
              }}
            >
              <Ionicons name="rocket" size={16} color={colors.text.inverse} />
              <Text style={styles.actionButtonText}>Publish</Text>
            </TouchableOpacity>
          )}
          {isPublished && (
            <View style={[styles.publishedBadge, { backgroundColor: colors.status.success + '20' }]}>
              <Ionicons name="checkmark-circle" size={14} color={colors.status.success} />
              <Text style={[styles.publishedText, { color: colors.status.success }]}>LIVE</Text>
            </View>
          )}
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
          placeholder="Search content..."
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
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          <TouchableOpacity
            style={[styles.filterChip, selectedType === 'ALL' && styles.filterChipActive]}
            onPress={() => setSelectedType('ALL')}
          >
            <Text style={[styles.filterChipText, selectedType === 'ALL' && styles.filterChipTextActive]}>
              All
            </Text>
          </TouchableOpacity>
          {CONTENT_TYPES.map((type) => (
            <TouchableOpacity
              key={type.value}
              style={[styles.filterChip, selectedType === type.value && styles.filterChipActive]}
              onPress={() => setSelectedType(type.value)}
            >
              <Ionicons
                name={type.icon as any}
                size={16}
                color={selectedType === type.value ? colors.text.inverse : colors.text.secondary}
              />
              <Text style={[styles.filterChipText, selectedType === type.value && styles.filterChipTextActive]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Status Filters */}
      <View style={styles.statusFiltersContainer}>
        {(['ALL', 'DRAFT', 'REVIEW', 'APPROVED', 'PUBLISHED', 'REJECTED'] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusFilterButton,
              selectedStatus === status && styles.statusFilterButtonActive,
              selectedStatus === status && { backgroundColor: STATUS_COLORS[status as ContentStatus] + '20' },
            ]}
            onPress={() => setSelectedStatus(status)}
          >
            <Text
              style={[
                styles.statusFilterText,
                selectedStatus === status && styles.statusFilterTextActive,
                selectedStatus === status && { color: STATUS_COLORS[status as ContentStatus] },
              ]}
            >
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content List */}
      <FlatList
        data={data?.items || []}
        renderItem={renderContentItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No content found</Text>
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
    paddingVertical: spacing.s,
  },
  filtersScroll: {
    paddingHorizontal: spacing.m,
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
    fontSize: typography.fontSize.sm,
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
  },
  statusFilterText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'uppercase',
  },
  statusFilterTextActive: {
    fontWeight: typography.fontWeight.bold,
  },
  list: {
    padding: spacing.m,
  },
  contentCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.m,
  },
  contentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  contentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  contentDetails: {
    flex: 1,
  },
  contentTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  contentType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textTransform: 'capitalize',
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
  contentMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.m,
    marginBottom: spacing.m,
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
  rejectionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.status.error + '20',
    borderRadius: 8,
    padding: spacing.s,
    marginBottom: spacing.m,
    gap: spacing.xs,
  },
  rejectionText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.status.error,
  },
  contentActions: {
    flexDirection: 'row',
    gap: spacing.s,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
  },
  reviewButton: {
    backgroundColor: colors.status.warning,
  },
  publishButton: {
    backgroundColor: colors.status.success,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  publishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: spacing.xs,
  },
  publishedText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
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
