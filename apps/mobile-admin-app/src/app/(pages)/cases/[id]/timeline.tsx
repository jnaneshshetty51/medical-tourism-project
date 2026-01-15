/**
 * Admin App - Case Timeline (Immutable Log)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientsService, CaseTimelineEntry } from '../../../../services/api/patients';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function CaseTimelineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);

  const { data: timeline, isLoading, refetch } = useQuery({
    queryKey: ['admin-case-timeline', id],
    queryFn: () => patientsService.getCaseTimeline(id!),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getActionIcon = (action: string) => {
    if (action.includes('CREATED')) return 'add-circle';
    if (action.includes('STATUS')) return 'swap-horizontal';
    if (action.includes('LOCK')) return 'lock-closed';
    if (action.includes('PAUSE')) return 'pause';
    if (action.includes('CANCEL')) return 'close-circle';
    if (action.includes('ASSIGN')) return 'person-add';
    return 'document-text';
  };

  const getActionColor = (action: string) => {
    if (action.includes('CREATED')) return colors.status.success;
    if (action.includes('STATUS')) return colors.primary.DEFAULT;
    if (action.includes('LOCK') || action.includes('CANCEL')) return colors.status.error;
    if (action.includes('PAUSE')) return colors.status.warning;
    return colors.text.secondary;
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Case Timeline</Text>
        <Text style={styles.subtitle}>Immutable activity log</Text>
      </View>

      {isLoading && !timeline ? (
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading timeline...</Text>
        </View>
      ) : timeline && timeline.length > 0 ? (
        <View style={styles.timeline}>
          {timeline.map((entry, index) => (
            <View key={entry.id} style={styles.timelineItem}>
              <View style={styles.timelineConnector}>
                <View style={[styles.timelineDot, { backgroundColor: getActionColor(entry.action) }]}>
                  <Ionicons
                    name={getActionIcon(entry.action) as any}
                    size={16}
                    color={colors.text.inverse}
                  />
                </View>
                {index < timeline.length - 1 && <View style={styles.timelineLine} />}
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineAction}>{entry.action}</Text>
                  <Text style={styles.timelineTime}>
                    {new Date(entry.timestamp).toLocaleString()}
                  </Text>
                </View>
                <Text style={styles.timelineDetails}>{entry.details}</Text>
                <Text style={styles.timelinePerformer}>By: {entry.performedBy}</Text>
                {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                  <View style={styles.metadata}>
                    {Object.entries(entry.metadata).map(([key, value]) => (
                      <Text key={key} style={styles.metadataItem}>
                        {key}: {String(value)}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <Ionicons name="time-outline" size={64} color={colors.text.tertiary} />
          <Text style={styles.emptyText}>No timeline entries</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: spacing.xl,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  timeline: {
    padding: spacing.m,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: spacing.l,
  },
  timelineConnector: {
    alignItems: 'center',
    marginRight: spacing.m,
  },
  timelineDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border.light,
    marginTop: spacing.xs,
    minHeight: 40,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  timelineAction: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  timelineTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  timelineDetails: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    lineHeight: 20,
  },
  timelinePerformer: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  metadata: {
    marginTop: spacing.s,
    paddingTop: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    gap: spacing.xs,
  },
  metadataItem: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontFamily: 'monospace',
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
