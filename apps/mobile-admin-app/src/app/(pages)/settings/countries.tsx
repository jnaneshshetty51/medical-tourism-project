/**
 * Admin App - Country & Treatment Controls Screen
 * Enable/disable countries and treatments, set restrictions
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Switch, TouchableOpacity, RefreshControl, TextInput, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { systemService, CountryControl, TreatmentControl } from '../../../services/api/system';
import { colors, spacing, typography, shadows } from '../../../theme';
import { useAuthStore } from '../../../store/authStore';
import { AdminRole } from '../../../config/roles';

export default function CountryTreatmentControlsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'countries' | 'treatments'>('countries');

  const { data: countries, isLoading: countriesLoading } = useQuery({
    queryKey: ['country-controls'],
    queryFn: () => systemService.getCountryControls(),
  });

  const { data: treatments, isLoading: treatmentsLoading } = useQuery({
    queryKey: ['treatment-controls'],
    queryFn: () => systemService.getTreatmentControls(),
  });

  const updateCountryMutation = useMutation({
    mutationFn: ({ countryCode, control }: { countryCode: string; control: Partial<CountryControl> }) =>
      systemService.updateCountryControl(countryCode, control),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['country-controls'] });
    },
  });

  const updateTreatmentMutation = useMutation({
    mutationFn: ({ treatmentId, control }: { treatmentId: string; control: Partial<TreatmentControl> }) =>
      systemService.updateTreatmentControl(treatmentId, control),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatment-controls'] });
    },
  });

  // Only Super Admin can access
  if (user?.role !== AdminRole.SUPER_ADMIN) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Access Denied. Super Admin only.</Text>
      </View>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['country-controls'] }),
      queryClient.invalidateQueries({ queryKey: ['treatment-controls'] }),
    ]);
    setRefreshing(false);
  };

  const handleCountryToggle = (countryCode: string, enabled: boolean) => {
    updateCountryMutation.mutate({ countryCode, control: { enabled } });
  };

  const handleTreatmentToggle = (treatmentId: string, enabled: boolean) => {
    updateTreatmentMutation.mutate({ treatmentId, control: { enabled } });
  };

  const renderCountry = ({ item }: { item: CountryControl }) => (
    <View style={styles.controlCard}>
      <View style={styles.controlHeader}>
        <View style={styles.controlInfo}>
          <Ionicons name="flag" size={24} color={item.enabled ? colors.status.success : colors.text.tertiary} />
          <View style={styles.controlText}>
            <Text style={styles.controlName}>{item.countryName}</Text>
            <Text style={styles.controlCode}>{item.countryCode}</Text>
          </View>
        </View>
        <Switch
          value={item.enabled}
          onValueChange={(enabled) => handleCountryToggle(item.countryCode, enabled)}
          trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
        />
      </View>
      {item.restrictions && (
        <View style={styles.restrictions}>
          {item.restrictions.maxCasesPerMonth && (
            <View style={styles.restrictionItem}>
              <Ionicons name="calendar" size={16} color={colors.text.secondary} />
              <Text style={styles.restrictionText}>
                Max {item.restrictions.maxCasesPerMonth} cases/month
              </Text>
            </View>
          )}
          {item.restrictions.requiresApproval && (
            <View style={styles.restrictionItem}>
              <Ionicons name="shield-checkmark" size={16} color={colors.status.warning} />
              <Text style={styles.restrictionText}>Requires approval</Text>
            </View>
          )}
        </View>
      )}
      <TouchableOpacity
        style={styles.editButton}
        onPress={() => router.push(`/(pages)/settings/countries/${item.countryCode}` as any)}
      >
        <Text style={styles.editButtonText}>Edit Restrictions</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary.DEFAULT} />
      </TouchableOpacity>
    </View>
  );

  const renderTreatment = ({ item }: { item: TreatmentControl }) => (
    <View style={styles.controlCard}>
      <View style={styles.controlHeader}>
        <View style={styles.controlInfo}>
          <Ionicons name="medical" size={24} color={item.enabled ? colors.status.success : colors.text.tertiary} />
          <View style={styles.controlText}>
            <Text style={styles.controlName}>{item.treatmentName}</Text>
            <Text style={styles.controlCode}>{item.treatmentId}</Text>
          </View>
        </View>
        <Switch
          value={item.enabled}
          onValueChange={(enabled) => handleTreatmentToggle(item.treatmentId, enabled)}
          trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
        />
      </View>
      {item.restrictions && (
        <View style={styles.restrictions}>
          {item.restrictions.requiresSpecialApproval && (
            <View style={styles.restrictionItem}>
              <Ionicons name="shield-checkmark" size={16} color={colors.status.warning} />
              <Text style={styles.restrictionText}>Requires special approval</Text>
            </View>
          )}
          {item.restrictions.minAge && (
            <View style={styles.restrictionItem}>
              <Ionicons name="person" size={16} color={colors.text.secondary} />
              <Text style={styles.restrictionText}>
                Age: {item.restrictions.minAge}-{item.restrictions.maxAge} years
              </Text>
            </View>
          )}
        </View>
      )}
      <TouchableOpacity
        style={styles.editButton}
        onPress={() => router.push(`/(pages)/settings/treatments/${item.treatmentId}` as any)}
      >
        <Text style={styles.editButtonText}>Edit Restrictions</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary.DEFAULT} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'countries' && styles.activeTab]}
          onPress={() => setActiveTab('countries')}
        >
          <Ionicons name="globe" size={20} color={activeTab === 'countries' ? colors.primary.DEFAULT : colors.text.secondary} />
          <Text style={[styles.tabText, activeTab === 'countries' && styles.activeTabText]}>
            Countries ({countries?.length || 0})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'treatments' && styles.activeTab]}
          onPress={() => setActiveTab('treatments')}
        >
          <Ionicons name="medical" size={20} color={activeTab === 'treatments' ? colors.primary.DEFAULT : colors.text.secondary} />
          <Text style={[styles.tabText, activeTab === 'treatments' && styles.activeTabText]}>
            Treatments ({treatments?.length || 0})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'countries' ? (
        <FlatList
          data={countries || []}
          renderItem={renderCountry}
          keyExtractor={(item) => item.countryCode}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="globe-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>No countries found</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={treatments || []}
          renderItem={renderTreatment}
          keyExtractor={(item) => item.treatmentId}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="medical-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>No treatments found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    textAlign: 'center',
    padding: spacing.m,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    padding: spacing.s,
    gap: spacing.s,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.m,
    borderRadius: 8,
    gap: spacing.s,
    backgroundColor: colors.background.primary,
  },
  activeTab: {
    backgroundColor: colors.primary.DEFAULT + '20',
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  tabText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  activeTabText: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.bold,
  },
  list: {
    padding: spacing.m,
  },
  controlCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  controlHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
  },
  controlInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.m,
  },
  controlText: {
    flex: 1,
  },
  controlName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  controlCode: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  restrictions: {
    marginTop: spacing.s,
    paddingTop: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    gap: spacing.xs,
  },
  restrictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
  },
  restrictionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.s,
    padding: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    gap: spacing.xs,
  },
  editButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary.DEFAULT,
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
