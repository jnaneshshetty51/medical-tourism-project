/**
 * Patient App - Case Timeline Screen
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { journeyService } from '@services/api/journey';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function CaseTimelineScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['case-timeline', caseId],
    queryFn: () => journeyService.getTimeline(),
    enabled: !!caseId,
    select: (data: any) => {
      // Filter timeline items for this specific case
      if (!caseId) return data;
      return {
        ...data,
        timeline: data.timeline.filter((item: any) => item.caseId === caseId),
        milestones: data.milestones.filter((milestone: any) => milestone.caseId === caseId),
      };
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { name: 'checkmark-circle', color: '#34C759' };
      case 'IN_PROGRESS':
        return { name: 'time', color: '#007AFF' };
      case 'PENDING':
        return { name: 'hourglass', color: '#FF9500' };
      default:
        return { name: 'ellipse', color: '#8E8E93' };
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'case':
        return 'folder';
      case 'quote':
        return 'document-text';
      case 'payment':
        return 'cash';
      case 'appointment':
        return 'calendar';
      case 'milestone':
        return 'flag';
      default:
        return 'ellipse';
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading timeline...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading timeline</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {data?.milestones && data.milestones.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Milestones</Text>
          {data.milestones.map((milestone: any, index: number) => {
            const statusIcon = getStatusIcon(milestone.status);
            const isLast = index === data.milestones.length - 1;

            return (
              <View key={milestone.id} style={styles.milestoneContainer}>
                <View style={styles.milestoneLine}>
                  {!isLast && <View style={styles.connectorLine} />}
                  <View
                    style={[
                      styles.milestoneIcon,
                      milestone.isCritical && styles.criticalIcon,
                    ]}
                  >
                    <Ionicons
                      name={statusIcon.name as any}
                      size={24}
                      color={statusIcon.color}
                    />
                  </View>
                </View>
                <View style={styles.milestoneContent}>
                  <View style={styles.milestoneHeader}>
                    <Text style={styles.milestoneTitle}>{milestone.title}</Text>
                    {milestone.isCritical && (
                      <View style={styles.criticalBadge}>
                        <Text style={styles.criticalText}>Critical</Text>
                      </View>
                    )}
                  </View>
                  {milestone.description && (
                    <Text style={styles.milestoneDescription}>
                      {milestone.description}
                    </Text>
                  )}
                  <View style={styles.milestoneDates}>
                    {milestone.expectedDate && (
                      <View style={styles.dateRow}>
                        <Ionicons name="calendar-outline" size={14} color="#666" />
                        <Text style={styles.dateText}>
                          Expected: {new Date(milestone.expectedDate).toLocaleDateString()}
                        </Text>
                      </View>
                    )}
                    {milestone.actualDate && (
                      <View style={styles.dateRow}>
                        <Ionicons name="checkmark-circle-outline" size={14} color="#34C759" />
                        <Text style={styles.dateText}>
                          Completed: {new Date(milestone.actualDate).toLocaleDateString()}
                        </Text>
                      </View>
                    )}
                    {milestone.isDelayed && (
                      <View style={styles.delayBadge}>
                        <Ionicons name="warning" size={14} color="#ff3b30" />
                        <Text style={styles.delayText}>
                          {milestone.delayDays} days delayed
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {data?.timeline && data.timeline.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity Timeline</Text>
          {data.timeline.map((item: any, index: number) => {
            const typeIcon = getTypeIcon(item.type);
            const statusIcon = getStatusIcon(item.status);

            return (
              <View key={item.id} style={styles.timelineItem}>
                <View style={styles.timelineIcon}>
                  <Ionicons name={typeIcon as any} size={20} color="#007AFF" />
                </View>
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineTitle}>{item.title}</Text>
                  {item.description && (
                    <Text style={styles.timelineDescription}>{item.description}</Text>
                  )}
                  <View style={styles.timelineFooter}>
                    <Text style={styles.timelineDate}>
                      {new Date(item.date).toLocaleDateString()}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusIcon.color }]}>
                      <Text style={styles.statusText}>{item.status}</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {(!data?.timeline || data.timeline.length === 0) &&
        (!data?.milestones || data.milestones.length === 0) && (
          <View style={styles.empty}>
            <Ionicons name="time-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No timeline data yet</Text>
          </View>
        )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  milestoneContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  milestoneLine: {
    position: 'relative',
    marginRight: 16,
  },
  connectorLine: {
    position: 'absolute',
    left: 11,
    top: 40,
    width: 2,
    height: '100%',
    backgroundColor: '#ddd',
  },
  milestoneIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  criticalIcon: {
    backgroundColor: '#ffebee',
    borderWidth: 2,
    borderColor: '#ff3b30',
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  criticalBadge: {
    backgroundColor: '#ff3b30',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  criticalText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  milestoneDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  milestoneDates: {
    gap: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: '#666',
  },
  delayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  delayText: {
    fontSize: 12,
    color: '#ff3b30',
    fontWeight: '500',
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  timelineDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  timelineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineDate: {
    fontSize: 12,
    color: '#999',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  error: {
    color: '#ff3b30',
    fontSize: 16,
  },
});
