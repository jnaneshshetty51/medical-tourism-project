/**
 * Admin App - Compliance Dashboard
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { complianceService } from '../../../services/api/compliance';
import { colors, spacing, typography, shadows } from '../../../theme';

export default function ComplianceDashboardScreen() {
  const router = useRouter();

  const { data: dashboard } = useQuery({
    queryKey: ['admin-compliance-dashboard'],
    queryFn: () => complianceService.getComplianceDashboard(),
  });

  const complianceModules = [
    {
      title: 'Consent Logs',
      description: 'View patient consent logs and tracking',
      icon: 'document-text',
      route: '/(pages)/compliance/consents',
      color: colors.primary.DEFAULT,
      count: dashboard?.totalConsents || 0,
    },
    {
      title: 'Medical Disclaimers',
      description: 'Manage medical disclaimers and versions',
      icon: 'medical',
      route: '/(pages)/compliance/disclaimers',
      color: colors.status.info,
      count: dashboard?.activeDisclaimers || 0,
    },
    {
      title: 'No-Guarantee Acknowledgements',
      description: 'Track no-guarantee acknowledgements',
      icon: 'warning',
      route: '/(pages)/compliance/no-guarantee',
      color: colors.status.warning,
    },
    {
      title: 'Data Privacy Acceptance',
      description: 'Monitor data privacy acceptances',
      icon: 'shield-checkmark',
      route: '/(pages)/compliance/data-privacy',
      color: colors.status.success,
    },
    {
      title: 'Incident Management',
      description: 'Manage complications and legal issues',
      icon: 'alert-circle',
      route: '/(pages)/compliance/incidents',
      color: colors.status.error,
      count: dashboard?.openIncidents || 0,
      badge: dashboard?.criticalIncidents || 0,
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Compliance & Legal</Text>
        <Text style={styles.subtitle}>Consent, legal, and incident management</Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <Ionicons name="document-text" size={24} color={colors.primary.DEFAULT} />
          <Text style={styles.summaryValue}>{dashboard?.totalConsents || 0}</Text>
          <Text style={styles.summaryLabel}>Total Consents</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="alert-circle" size={24} color={colors.status.error} />
          <Text style={styles.summaryValue}>{dashboard?.openIncidents || 0}</Text>
          <Text style={styles.summaryLabel}>Open Incidents</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="warning" size={24} color={colors.status.warning} />
          <Text style={styles.summaryValue}>{dashboard?.criticalIncidents || 0}</Text>
          <Text style={styles.summaryLabel}>Critical</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="checkmark-circle" size={24} color={colors.status.success} />
          <Text style={styles.summaryValue}>{dashboard?.resolvedIncidents || 0}</Text>
          <Text style={styles.summaryLabel}>Resolved</Text>
        </View>
      </View>

      {/* Compliance Modules */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Compliance Modules</Text>
        {complianceModules.map((module, index) => (
          <TouchableOpacity
            key={index}
            style={styles.moduleCard}
            onPress={() => router.push(module.route as any)}
          >
            <View style={[styles.moduleIcon, { backgroundColor: module.color + '20' }]}>
              <Ionicons name={module.icon as any} size={28} color={module.color} />
            </View>
            <View style={styles.moduleContent}>
              <View style={styles.moduleHeader}>
                <Text style={styles.moduleTitle}>{module.title}</Text>
                {module.count !== undefined && (
                  <View style={[styles.countBadge, { backgroundColor: module.color + '20' }]}>
                    <Text style={[styles.countText, { color: module.color }]}>
                      {module.count}
                    </Text>
                  </View>
                )}
                {module.badge !== undefined && module.badge > 0 && (
                  <View style={[styles.criticalBadge, { backgroundColor: colors.status.error }]}>
                    <Text style={styles.criticalText}>{module.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.moduleDescription}>{module.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </View>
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
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.m,
    gap: spacing.m,
  },
  summaryCard: {
    width: '47%',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    alignItems: 'center',
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  summaryValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.s,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  section: {
    padding: spacing.m,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  moduleCard: {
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
  moduleIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  moduleContent: {
    flex: 1,
  },
  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: spacing.s,
  },
  moduleTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  countBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  countText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  criticalBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  criticalText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  moduleDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
});
