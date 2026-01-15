/**
 * Admin App - Reports List Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ReportType } from '../../services/api/reports';
import { colors, spacing, typography, shadows } from '../../theme';

interface ReportItem {
  type: ReportType;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const REPORTS: ReportItem[] = [
  {
    type: 'COUNTRY_WISE_CASES',
    title: 'Country-wise Cases',
    description: 'View case distribution and revenue by country',
    icon: 'globe',
    color: colors.primary.DEFAULT,
  },
  {
    type: 'TREATMENT_WISE_DEMAND',
    title: 'Treatment-wise Demand',
    description: 'Analyze treatment demand trends and conversion rates',
    icon: 'medical',
    color: colors.status.info,
  },
  {
    type: 'HOSPITAL_WISE_REVENUE',
    title: 'Hospital-wise Revenue',
    description: 'Track revenue performance by hospital',
    icon: 'business',
    color: colors.status.success,
  },
  {
    type: 'DOCTOR_RESPONSE_METRICS',
    title: 'Doctor Response Metrics',
    description: 'Monitor doctor response times and performance',
    icon: 'person',
    color: colors.secondary.DEFAULT,
  },
  {
    type: 'FUNNEL_DROP_OFFS',
    title: 'Funnel Drop-offs',
    description: 'Identify bottlenecks in the case funnel',
    icon: 'trending-down',
    color: colors.status.warning,
  },
];

export default function ReportsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Could refresh scheduled reports or other data
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderReport = ({ item }: { item: ReportItem }) => {
    return (
      <TouchableOpacity
        style={styles.reportCard}
        onPress={() => router.push(`/(pages)/reports/${item.type}`)}
      >
        <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
          <Ionicons name={item.icon as any} size={32} color={item.color} />
        </View>
        <View style={styles.reportInfo}>
          <Text style={styles.reportTitle}>{item.title}</Text>
          <Text style={styles.reportDescription}>{item.description}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={REPORTS}
        renderItem={renderReport}
        keyExtractor={(item) => item.type}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Reports & Analytics</Text>
            <Text style={styles.headerSubtitle}>Standard reports and analytics</Text>
            <TouchableOpacity
              style={styles.scheduledButton}
              onPress={() => router.push('/(pages)/reports/scheduled')}
            >
              <Ionicons name="calendar" size={16} color={colors.primary.DEFAULT} />
              <Text style={styles.scheduledButtonText}>Scheduled Reports</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No reports available</Text>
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
  header: {
    padding: spacing.m,
    paddingBottom: spacing.s,
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.m,
  },
  scheduledButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  scheduledButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary.DEFAULT,
  },
  list: {
    padding: spacing.m,
  },
  reportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  reportDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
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
