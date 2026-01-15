/**
 * Admin App - Patients Master View
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientsService, Patient } from '../../services/api/patients';
import { colors, spacing, typography, shadows } from '../../theme';

export default function PatientsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-patients', searchQuery],
    queryFn: () => patientsService.getAll({ search: searchQuery }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderPatient = ({ item }: { item: Patient }) => {
    const activeCases = item.cases?.filter(c => !c.isCancelled && c.status !== 'CLOSED').length || 0;
    const pastCases = item.cases?.filter(c => c.isCancelled || c.status === 'CLOSED').length || 0;

    return (
      <TouchableOpacity
        style={styles.patientCard}
        onPress={() => router.push(`/(pages)/patients/${item.id}`)}
      >
        <View style={styles.patientHeader}>
          <View style={styles.patientIdContainer}>
            <Ionicons name="person-circle" size={32} color={colors.primary.DEFAULT} />
            <View style={styles.patientInfo}>
              <Text style={styles.patientId}>{item.anonymizedId}</Text>
              <View style={styles.patientMeta}>
                <Ionicons name="globe" size={14} color={colors.text.tertiary} />
                <Text style={styles.patientMetaText}>{item.country}</Text>
                <Ionicons name="language" size={14} color={colors.text.tertiary} style={styles.metaIcon} />
                <Text style={styles.patientMetaText}>{item.language.toUpperCase()}</Text>
              </View>
            </View>
          </View>
          <View style={[styles.consentBadge, { backgroundColor: item.consentAccepted ? colors.status.success + '20' : colors.status.error + '20' }]}>
            <Ionicons
              name={item.consentAccepted ? 'checkmark-circle' : 'close-circle'}
              size={16}
              color={item.consentAccepted ? colors.status.success : colors.status.error}
            />
            <Text style={[styles.consentText, { color: item.consentAccepted ? colors.status.success : colors.status.error }]}>
              {item.consentAccepted ? 'Consented' : 'Pending'}
            </Text>
          </View>
        </View>

        <View style={styles.casesSummary}>
          <View style={styles.caseStat}>
            <Ionicons name="folder-open" size={16} color={colors.status.info} />
            <Text style={styles.caseStatText}>{activeCases} Active</Text>
          </View>
          <View style={styles.caseStat}>
            <Ionicons name="archive" size={16} color={colors.text.tertiary} />
            <Text style={styles.caseStatText}>{pastCases} Past</Text>
          </View>
          <View style={styles.caseStat}>
            <Ionicons name="document-text" size={16} color={colors.text.tertiary} />
            <Text style={styles.caseStatText}>{item.cases?.length || 0} Total</Text>
          </View>
        </View>

        <View style={styles.legalStatus}>
          <Text style={styles.legalLabel}>Legal Acceptance:</Text>
          <View style={styles.legalItems}>
            {item.legalAcceptance.termsAccepted && (
              <View style={styles.legalItem}>
                <Ionicons name="checkmark" size={12} color={colors.status.success} />
                <Text style={styles.legalItemText}>Terms</Text>
              </View>
            )}
            {item.legalAcceptance.privacyAccepted && (
              <View style={styles.legalItem}>
                <Ionicons name="checkmark" size={12} color={colors.status.success} />
                <Text style={styles.legalItemText}>Privacy</Text>
              </View>
            )}
            {item.legalAcceptance.dataSharingAccepted && (
              <View style={styles.legalItem}>
                <Ionicons name="checkmark" size={12} color={colors.status.success} />
                <Text style={styles.legalItemText}>Data Sharing</Text>
              </View>
            )}
            {item.legalAcceptance.medicalDisclaimerAccepted && (
              <View style={styles.legalItem}>
                <Ionicons name="checkmark" size={12} color={colors.status.success} />
                <Text style={styles.legalItemText}>Medical</Text>
              </View>
            )}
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
          placeholder="Search by ID, country..."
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

      {/* Patients List */}
      <FlatList
        data={data?.patients || []}
        renderItem={renderPatient}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No patients found</Text>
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
  list: {
    padding: spacing.m,
  },
  patientCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  patientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.m,
  },
  patientIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  patientInfo: {
    marginLeft: spacing.m,
    flex: 1,
  },
  patientId: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  patientMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaIcon: {
    marginLeft: spacing.s,
  },
  patientMetaText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  consentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: spacing.xs,
  },
  consentText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  casesSummary: {
    flexDirection: 'row',
    gap: spacing.m,
    marginBottom: spacing.m,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  caseStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  caseStatText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  legalStatus: {
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  legalLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  legalItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
  },
  legalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.background.primary,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  legalItemText: {
    fontSize: typography.fontSize.xs,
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
