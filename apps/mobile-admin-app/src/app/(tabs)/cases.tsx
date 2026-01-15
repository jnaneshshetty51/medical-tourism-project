/**
 * Admin App - Cases Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';

export default function CasesScreen() {
  const router = useRouter();

  // TODO: Replace with actual data
  const cases = [
    { id: '1', patient: 'John Doe', treatment: 'Cardiac Surgery', status: 'PENDING' },
    { id: '2', patient: 'Jane Smith', treatment: 'Orthopedic', status: 'APPROVED' },
  ];

  return (
    <View style={styles.container}>
      <FlatList
        data={cases}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.caseCard}
            onPress={() => router.push(`/(pages)/cases/${item.id}`)}
          >
            <View style={styles.caseHeader}>
              <Text style={styles.caseTitle}>{item.patient}</Text>
              <View style={[styles.statusBadge, { backgroundColor: colors.status.info + '20' }]}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.caseTreatment}>{item.treatment}</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="folder-open-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No cases found</Text>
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
  list: {
    padding: spacing.m,
  },
  caseCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  caseTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  statusBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.status.info,
  },
  caseTreatment: {
    fontSize: typography.fontSize.base,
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
