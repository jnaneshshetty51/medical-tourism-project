/**
 * Hospital App - System Controls Screen
 * Feature toggles and country/treatment-level controls
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  systemControlsService,
  FeatureToggle,
  CountryControl,
  TreatmentControl,
  FeatureToggleStatus,
} from '../../../services/api/system-controls';
import { colors, spacing, typography, shadows } from '@/theme';

const CATEGORY_COLORS: Record<string, string> = {
  FEATURE: colors.status.info,
  INTEGRATION: colors.status.success,
  PAYMENT: colors.status.error,
  COMMUNICATION: colors.status.warning,
  ANALYTICS: colors.gray[400],
};

export default function SystemControlsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'features' | 'countries' | 'treatments'>('features');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['system-controls'],
    queryFn: () => systemControlsService.getAll(),
  });

  const updateFeatureToggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: FeatureToggleStatus }) =>
      systemControlsService.updateFeatureToggle(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-controls'] });
      Alert.alert('Success', 'Feature toggle updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update feature toggle');
    },
  });

  const updateCountryControlMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CountryControl> }) =>
      systemControlsService.updateCountryControl(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-controls'] });
      Alert.alert('Success', 'Country control updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update country control');
    },
  });

  const updateTreatmentControlMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TreatmentControl> }) =>
      systemControlsService.updateTreatmentControl(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-controls'] });
      Alert.alert('Success', 'Treatment control updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update treatment control');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleFeatureToggle = (toggle: FeatureToggle, value: boolean) => {
    const status: FeatureToggleStatus = value ? 'ENABLED' : 'DISABLED';
    if (toggle.requiresRestart) {
      Alert.alert(
        'Restart Required',
        'This change requires an app restart to take effect. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            onPress: () => updateFeatureToggleMutation.mutate({ id: toggle.id, status }),
          },
        ]
      );
    } else {
      updateFeatureToggleMutation.mutate({ id: toggle.id, status });
    }
  };

  const handleCountryToggle = (country: CountryControl, value: boolean) => {
    updateCountryControlMutation.mutate({
      id: country.id,
      data: { enabled: value },
    });
  };

  const handleCountryFeatureToggle = (country: CountryControl, featureKey: string, value: boolean) => {
    const updatedFeatures = {
      ...country.features,
      [featureKey]: value,
    };
    updateCountryControlMutation.mutate({
      id: country.id,
      data: { features: updatedFeatures },
    });
  };

  const handleTreatmentToggle = (treatment: TreatmentControl, value: boolean) => {
    updateTreatmentControlMutation.mutate({
      id: treatment.id,
      data: { enabled: value },
    });
  };

  const getStatusColor = (status: FeatureToggleStatus) => {
    switch (status) {
      case 'ENABLED':
        return colors.status.success;
      case 'DISABLED':
        return colors.gray[400];
      case 'CONDITIONAL':
        return colors.status.warning;
      default:
        return colors.text.secondary;
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading system controls...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading system controls</Text>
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
        <Text style={styles.headerTitle}>System Controls</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'features' && styles.tabActive]}
          onPress={() => setActiveTab('features')}
        >
          <Ionicons
            name="toggle-outline"
            size={20}
            color={activeTab === 'features' ? colors.primary.DEFAULT : colors.text.secondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'features' && { color: colors.primary.DEFAULT },
            ]}
          >
            Features
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'countries' && styles.tabActive]}
          onPress={() => setActiveTab('countries')}
        >
          <Ionicons
            name="globe-outline"
            size={20}
            color={activeTab === 'countries' ? colors.primary.DEFAULT : colors.text.secondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'countries' && { color: colors.primary.DEFAULT },
            ]}
          >
            Countries
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'treatments' && styles.tabActive]}
          onPress={() => setActiveTab('treatments')}
        >
          <Ionicons
            name="medical-outline"
            size={20}
            color={activeTab === 'treatments' ? colors.primary.DEFAULT : colors.text.secondary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'treatments' && { color: colors.primary.DEFAULT },
            ]}
          >
            Treatments
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Feature Toggles */}
        {activeTab === 'features' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Feature Toggles</Text>
            {data?.featureToggles.map((toggle) => {
              const isEnabled = toggle.status === 'ENABLED';
              const categoryColor = CATEGORY_COLORS[toggle.category] || colors.text.secondary;

              return (
                <View key={toggle.id} style={styles.toggleCard}>
                  <View style={styles.toggleHeader}>
                    <View style={styles.toggleLeft}>
                      <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
                      <View style={styles.toggleInfo}>
                        <Text style={styles.toggleName}>{toggle.name}</Text>
                        <Text style={styles.toggleKey}>{toggle.key}</Text>
                        <Text style={styles.toggleDescription}>{toggle.description}</Text>
                      </View>
                    </View>
                    <Switch
                      value={isEnabled}
                      onValueChange={(value) => handleFeatureToggle(toggle, value)}
                      trackColor={{ false: colors.gray[300], true: categoryColor }}
                      thumbColor={isEnabled ? colors.text.inverse : colors.gray[400]}
                    />
                  </View>
                  <View style={styles.toggleFooter}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(toggle.status) + '20' }]}>
                      <View style={[styles.statusDot, { backgroundColor: getStatusColor(toggle.status) }]} />
                      <Text style={[styles.statusText, { color: getStatusColor(toggle.status) }]}>
                        {toggle.status}
                      </Text>
                    </View>
                    {toggle.requiresRestart && (
                      <View style={styles.restartBadge}>
                        <Ionicons name="refresh" size={12} color={colors.status.warning} />
                        <Text style={styles.restartText}>Restart Required</Text>
                      </View>
                    )}
                    <Text style={styles.categoryText}>{toggle.category}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Country Controls */}
        {activeTab === 'countries' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Country-Level Controls</Text>
            {data?.countryControls.map((country) => (
              <View key={country.id} style={styles.countryCard}>
                <View style={styles.countryHeader}>
                  <View style={styles.countryLeft}>
                    <View style={styles.countryFlag}>
                      <Text style={styles.countryCode}>{country.countryCode}</Text>
                    </View>
                    <View style={styles.countryInfo}>
                      <Text style={styles.countryName}>{country.countryName}</Text>
                      <Text style={styles.countryCodeText}>{country.countryCode}</Text>
                    </View>
                  </View>
                  <Switch
                    value={country.enabled}
                    onValueChange={(value) => handleCountryToggle(country, value)}
                    trackColor={{ false: colors.gray[300], true: colors.primary.DEFAULT }}
                    thumbColor={country.enabled ? colors.text.inverse : colors.gray[400]}
                  />
                </View>

                {country.enabled && (
                  <View style={styles.featuresSection}>
                    <Text style={styles.featuresTitle}>Feature Availability</Text>
                    {Object.entries(country.features).map(([featureKey, enabled]) => {
                      const feature = data?.featureToggles.find((f) => f.key === featureKey);
                      return (
                        <View key={featureKey} style={styles.featureRow}>
                          <View style={styles.featureLeft}>
                            <Text style={styles.featureName}>{feature?.name || featureKey}</Text>
                            <Text style={styles.featureKey}>{featureKey}</Text>
                          </View>
                          <Switch
                            value={enabled}
                            onValueChange={(value) => handleCountryFeatureToggle(country, featureKey, value)}
                            trackColor={{ false: colors.gray[300], true: colors.primary.DEFAULT }}
                            thumbColor={enabled ? colors.text.inverse : colors.gray[400]}
                          />
                        </View>
                      );
                    })}
                  </View>
                )}

                {country.restrictions && (
                  <View style={styles.restrictionsSection}>
                    <Text style={styles.restrictionsTitle}>Restrictions</Text>
                    {country.restrictions.paymentMethods && (
                      <View style={styles.restrictionItem}>
                        <Text style={styles.restrictionLabel}>Payment Methods:</Text>
                        <Text style={styles.restrictionValue}>
                          {country.restrictions.paymentMethods.join(', ')}
                        </Text>
                      </View>
                    )}
                    {country.restrictions.languages && (
                      <View style={styles.restrictionItem}>
                        <Text style={styles.restrictionLabel}>Languages:</Text>
                        <Text style={styles.restrictionValue}>
                          {country.restrictions.languages.join(', ')}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Treatment Controls */}
        {activeTab === 'treatments' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Treatment-Level Controls</Text>
            {data?.treatmentControls.map((treatment) => (
              <View key={treatment.id} style={styles.treatmentCard}>
                <View style={styles.treatmentHeader}>
                  <View style={styles.treatmentLeft}>
                    <View style={[styles.treatmentIcon, { backgroundColor: treatment.enabled ? colors.status.success + '20' : colors.gray[100] }]}>
                      <Ionicons
                        name="medical"
                        size={24}
                        color={treatment.enabled ? colors.status.success : colors.gray[400]}
                      />
                    </View>
                    <View style={styles.treatmentInfo}>
                      <Text style={styles.treatmentName}>{treatment.treatmentName}</Text>
                      <Text style={styles.treatmentCategory}>{treatment.category}</Text>
                      <Text style={styles.treatmentId}>{treatment.treatmentId}</Text>
                    </View>
                  </View>
                  <Switch
                    value={treatment.enabled}
                    onValueChange={(value) => handleTreatmentToggle(treatment, value)}
                    trackColor={{ false: colors.gray[300], true: colors.primary.DEFAULT }}
                    thumbColor={treatment.enabled ? colors.text.inverse : colors.gray[400]}
                  />
                </View>

                {treatment.enabled && (
                  <>
                    {treatment.availableCountries && treatment.availableCountries.length > 0 && (
                      <View style={styles.treatmentDetail}>
                        <Text style={styles.treatmentDetailLabel}>Available Countries:</Text>
                        <Text style={styles.treatmentDetailValue}>
                          {treatment.availableCountries.join(', ')}
                        </Text>
                      </View>
                    )}
                    {treatment.pricing && (
                      <View style={styles.treatmentDetail}>
                        <Text style={styles.treatmentDetailLabel}>Pricing:</Text>
                        <Text style={styles.treatmentDetailValue}>
                          {treatment.pricing.currency} {treatment.pricing.basePrice?.toLocaleString()}
                          {treatment.pricing.variablePricing && ' (Variable)'}
                        </Text>
                      </View>
                    )}
                    {treatment.restrictions && (
                      <View style={styles.restrictionsSection}>
                        <Text style={styles.restrictionsTitle}>Restrictions</Text>
                        {treatment.restrictions.minAge && (
                          <Text style={styles.restrictionText}>
                            Minimum Age: {treatment.restrictions.minAge}
                          </Text>
                        )}
                        {treatment.restrictions.maxAge && (
                          <Text style={styles.restrictionText}>
                            Maximum Age: {treatment.restrictions.maxAge}
                          </Text>
                        )}
                        {treatment.restrictions.requiredDocuments && (
                          <View style={styles.restrictionItem}>
                            <Text style={styles.restrictionLabel}>Required Documents:</Text>
                            <Text style={styles.restrictionValue}>
                              {treatment.restrictions.requiredDocuments.join(', ')}
                            </Text>
                          </View>
                        )}
                      </View>
                    )}
                  </>
                )}
                {treatment.metadata?.notes && (
                  <View style={styles.notesSection}>
                    <Text style={styles.notesText}>{treatment.metadata.notes}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    paddingHorizontal: spacing.base,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary.DEFAULT,
  },
  tabText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.base,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  toggleCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  toggleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  toggleLeft: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  categoryDot: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginTop: spacing.xs,
  },
  toggleInfo: {
    flex: 1,
  },
  toggleName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  toggleKey: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontFamily: 'monospace',
    marginBottom: spacing.xs,
  },
  toggleDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  toggleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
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
  },
  restartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    backgroundColor: colors.status.warning + '20',
    gap: spacing.xs,
  },
  restartText: {
    fontSize: typography.fontSize.xs,
    color: colors.status.warning,
    fontWeight: typography.fontWeight.medium,
  },
  categoryText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginLeft: 'auto',
  },
  countryCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  countryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  countryLeft: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  countryFlag: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary.DEFAULT + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryCode: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  countryCodeText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  featuresSection: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  featuresTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  featureLeft: {
    flex: 1,
  },
  featureName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  featureKey: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontFamily: 'monospace',
  },
  restrictionsSection: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  restrictionsTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  restrictionItem: {
    marginBottom: spacing.sm,
  },
  restrictionLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  restrictionValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  treatmentCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  treatmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  treatmentLeft: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
  },
  treatmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  treatmentInfo: {
    flex: 1,
  },
  treatmentName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  treatmentCategory: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  treatmentId: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontFamily: 'monospace',
  },
  treatmentDetail: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  treatmentDetailLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  treatmentDetailValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  restrictionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  notesSection: {
    marginTop: spacing.md,
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  notesText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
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
