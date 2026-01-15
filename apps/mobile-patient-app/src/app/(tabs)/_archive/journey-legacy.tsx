/**
 * Patient App - Journey Screen
 * Overall patient journey timeline across all cases
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { journeyService, JourneyResponse } from '@services/api/journey';
import { Ionicons } from '@expo/vector-icons';

export default function JourneyScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCase, setSelectedCase] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading, error, refetch } = useQuery<JourneyResponse>({
    queryKey: ['patient-journey'],
    queryFn: () => journeyService.getTimeline(),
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
      case 'DELAYED':
        return { name: 'warning', color: '#FF3B30' };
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

  const getCategoryIcon = (category?: string) => {
    // Map category to icon if available in metadata
    if (!category) return 'ellipse';
    const categoryMap: Record<string, string> = {
      ENQUIRY: 'document-text',
      QUOTE: 'cash',
      PAYMENT: 'card',
      DOCUMENT: 'folder',
      TRAVEL: 'airplane',
      TREATMENT: 'medical',
      RECOVERY: 'heart',
      FOLLOW_UP: 'calendar',
    };
    return categoryMap[category] || 'ellipse';
  };

  // Get unique cases from timeline
  const getUniqueCases = () => {
    if (!data?.timeline) return [];
    const cases = new Map<string, { id: string; title: string }>();
    data.timeline.forEach((item) => {
      if (item.caseId && !cases.has(item.caseId)) {
        cases.set(item.caseId, {
          id: item.caseId,
          title: item.metadata?.caseTitle || `Case ${item.caseId}`,
        });
      }
    });
    return Array.from(cases.values());
  };

  // Filter timeline items
  const filteredTimeline = data?.timeline.filter((item) => {
    if (selectedCase !== 'all' && item.caseId !== selectedCase) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    return true;
  }) || [];

  // Calculate stats from milestones
  const stats = data?.milestones.reduce(
    (acc, milestone) => {
      acc.total++;
      if (milestone.status === 'COMPLETED') acc.completed++;
      else if (milestone.status === 'IN_PROGRESS') acc.inProgress++;
      else if (milestone.status === 'PENDING') acc.pending++;
      if (milestone.isDelayed) acc.delayed++;
      return acc;
    },
    { total: 0, completed: 0, inProgress: 0, pending: 0, delayed: 0 }
  ) || { total: 0, completed: 0, inProgress: 0, pending: 0, delayed: 0 };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading journey...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Error loading journey</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const uniqueCases = getUniqueCases();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Treatment Journey</Text>
        <Text style={styles.subtitle}>Track your complete medical treatment journey</Text>
      </View>

      {/* Stats Cards */}
      {data && (
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="folder" size={24} color="#007AFF" />
            <Text style={styles.statValue}>{uniqueCases.length}</Text>
            <Text style={styles.statLabel}>Cases</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            <Text style={styles.statValue}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="time" size={24} color="#007AFF" />
            <Text style={styles.statValue}>{stats.inProgress}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="hourglass" size={24} color="#FF9500" />
            <Text style={styles.statValue}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>
      )}

      {/* Progress Bar */}
      {data && data.overallProgress !== undefined && (
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Overall Progress</Text>
            <Text style={styles.progressValue}>{Math.round(data.overallProgress)}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${data.overallProgress}%` }]}
            />
          </View>
        </View>
      )}

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Filter by Case:</Text>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[styles.filterButton, selectedCase === 'all' && styles.filterButtonActive]}
              onPress={() => setSelectedCase('all')}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedCase === 'all' && styles.filterButtonTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {uniqueCases.map((caseItem) => (
              <TouchableOpacity
                key={caseItem.id}
                style={[
                  styles.filterButton,
                  selectedCase === caseItem.id && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedCase(caseItem.id)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    selectedCase === caseItem.id && styles.filterButtonTextActive,
                  ]}
                >
                  {caseItem.title.length > 15
                    ? `${caseItem.title.substring(0, 15)}...`
                    : caseItem.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Filter by Status:</Text>
          <View style={styles.filterButtons}>
            {['all', 'COMPLETED', 'IN_PROGRESS', 'PENDING', 'DELAYED'].map((status) => (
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
                    styles.filterButtonText,
                    statusFilter === status && styles.filterButtonTextActive,
                  ]}
                >
                  {status === 'all' ? 'All' : status.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Milestones Section */}
      {data?.milestones && data.milestones.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Milestones</Text>
          {data.milestones
            .filter((milestone) => {
              if (selectedCase !== 'all' && milestone.caseId !== selectedCase) return false;
              if (statusFilter !== 'all' && milestone.status !== statusFilter) return false;
              return true;
            })
            .map((milestone, index, filtered) => {
              const statusIcon = getStatusIcon(milestone.status);
              const isLast = index === filtered.length - 1;

              return (
                <View key={milestone.id} style={styles.milestoneContainer}>
                  <View style={styles.milestoneLine}>
                    {!isLast && <View style={styles.connectorLine} />}
                    <View
                      style={[
                        styles.milestoneIcon,
                        milestone.isCritical && styles.criticalIcon,
                        { backgroundColor: statusIcon.color + '20' },
                      ]}
                    >
                      <Ionicons
                        name={statusIcon.name as any}
                        size={20}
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
                      <Text style={styles.milestoneDescription}>{milestone.description}</Text>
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
                          <Ionicons name="warning" size={14} color="#FF3B30" />
                          <Text style={styles.delayText}>
                            {milestone.delayDays} days delayed
                          </Text>
                        </View>
                      )}
                    </View>
                    {milestone.caseId && (
                      <TouchableOpacity
                        style={styles.caseLink}
                        onPress={() => router.push(`/(tabs)/cases/${milestone.caseId}`)}
                      >
                        <Text style={styles.caseLinkText}>View Case →</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
        </View>
      )}

      {/* Timeline Section */}
      {filteredTimeline.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity Timeline</Text>
          {filteredTimeline.map((item, index) => {
            const typeIcon = getTypeIcon(item.type);
            const statusIcon = getStatusIcon(item.status);

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.timelineItem}
                onPress={() => {
                  if (item.caseId) {
                    router.push(`/(tabs)/cases/${item.caseId}`);
                  }
                }}
              >
                <View style={[styles.timelineIcon, { backgroundColor: statusIcon.color + '20' }]}>
                  <Ionicons name={typeIcon as any} size={20} color={statusIcon.color} />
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
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Empty State */}
      {(!data?.timeline || filteredTimeline.length === 0) &&
        (!data?.milestones || data.milestones.length === 0) && (
          <View style={styles.empty}>
            <Ionicons name="map-outline" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>No journey data yet</Text>
            <Text style={styles.emptyText}>
              Your treatment journey timeline will appear here as you progress.
            </Text>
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
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  progressContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  progressValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  filterRow: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  criticalIcon: {
    borderWidth: 2,
    borderColor: '#FF3B30',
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
    backgroundColor: '#FF3B30',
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
    marginBottom: 8,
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
    color: '#FF3B30',
    fontWeight: '500',
  },
  caseLink: {
    marginTop: 8,
  },
  caseLinkText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});
