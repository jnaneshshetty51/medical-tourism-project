/**
 * Admin App - Incident Management Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl, Modal, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { complianceService, Incident, IncidentType, IncidentSeverity, IncidentStatus } from '../../../services/api/compliance';
import { colors, spacing, typography, shadows } from '../../../theme';

const INCIDENT_TYPES: Array<{ value: IncidentType; label: string; icon: string }> = [
  { value: 'COMPLICATION', label: 'Complication', icon: 'medical' },
  { value: 'LEGAL_ISSUE', label: 'Legal Issue', icon: 'document-text' },
  { value: 'COMPLIANCE_VIOLATION', label: 'Compliance', icon: 'shield-checkmark' },
  { value: 'DATA_BREACH', label: 'Data Breach', icon: 'lock-closed' },
  { value: 'QUALITY_ISSUE', label: 'Quality', icon: 'warning' },
  { value: 'OTHER', label: 'Other', icon: 'ellipse' },
];

const SEVERITY_COLORS: Record<IncidentSeverity, string> = {
  CRITICAL: colors.status.error,
  HIGH: colors.status.warning,
  MEDIUM: colors.status.info,
  LOW: colors.text.secondary,
};

export default function IncidentsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedType, setSelectedType] = useState<IncidentType | 'ALL'>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<IncidentSeverity | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<IncidentStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newIncident, setNewIncident] = useState({
    type: 'COMPLICATION' as IncidentType,
    severity: 'MEDIUM' as IncidentSeverity,
    title: '',
    description: '',
    caseId: '',
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-incidents', selectedType, selectedSeverity, selectedStatus, searchQuery],
    queryFn: () => complianceService.getIncidents({
      type: selectedType !== 'ALL' ? selectedType : undefined,
      severity: selectedSeverity !== 'ALL' ? selectedSeverity : undefined,
      status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
    }),
  });

  const createMutation = useMutation({
    mutationFn: (incident: any) => complianceService.createIncident(incident),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-incidents'] });
      setShowCreateModal(false);
      setNewIncident({
        type: 'COMPLICATION',
        severity: 'MEDIUM',
        title: '',
        description: '',
        caseId: '',
      });
      Alert.alert('Success', 'Incident created');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getIncidentIcon = (type: IncidentType) => {
    const incidentType = INCIDENT_TYPES.find(t => t.value === type);
    return incidentType?.icon || 'alert-circle';
  };

  const renderIncident = ({ item }: { item: Incident }) => {
    const severityColor = SEVERITY_COLORS[item.severity];

    return (
      <TouchableOpacity
        style={styles.incidentCard}
        onPress={() => router.push(`/(pages)/compliance/incidents/${item.id}`)}
      >
        <View style={styles.incidentHeader}>
          <View style={styles.incidentInfo}>
            <View style={[styles.incidentIcon, { backgroundColor: severityColor + '20' }]}>
              <Ionicons name={getIncidentIcon(item.type) as any} size={20} color={severityColor} />
            </View>
            <View style={styles.incidentDetails}>
              <Text style={styles.incidentTitle}>{item.title}</Text>
              <Text style={styles.incidentType}>{item.type.replace(/_/g, ' ')}</Text>
            </View>
          </View>
          <View style={[styles.severityBadge, { backgroundColor: severityColor + '20' }]}>
            <Text style={[styles.severityText, { color: severityColor }]}>
              {item.severity}
            </Text>
          </View>
        </View>

        <Text style={styles.incidentDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.incidentMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="time" size={14} color={colors.text.tertiary} />
            <Text style={styles.metaText}>
              {new Date(item.reportedAt).toLocaleDateString()}
            </Text>
          </View>
          <View style={[styles.statusBadge, {
            backgroundColor: (item.status === 'RESOLVED' ? colors.status.success :
              item.status === 'INVESTIGATING' ? colors.status.warning :
              item.status === 'CLOSED' ? colors.text.tertiary :
              colors.status.info) + '20'
          }]}>
            <Text style={[styles.statusText, {
              color: item.status === 'RESOLVED' ? colors.status.success :
                item.status === 'INVESTIGATING' ? colors.status.warning :
                item.status === 'CLOSED' ? colors.text.tertiary :
                colors.status.info
            }]}>
              {item.status}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Create Button */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Incident Management</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color={colors.text.inverse} />
          <Text style={styles.createButtonText}>New Incident</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.tertiary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search incidents..."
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

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Type:</Text>
        <View style={styles.filtersRow}>
          {(['ALL', ...INCIDENT_TYPES.map(t => t.value)] as const).map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.filterChip, selectedType === type && styles.filterChipActive]}
              onPress={() => setSelectedType(type)}
            >
              <Text style={[styles.filterChipText, selectedType === type && styles.filterChipTextActive]}>
                {type === 'ALL' ? 'All' : INCIDENT_TYPES.find(t => t.value === type)?.label || type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Severity:</Text>
        <View style={styles.filtersRow}>
          {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((severity) => (
            <TouchableOpacity
              key={severity}
              style={[
                styles.filterChip,
                selectedSeverity === severity && styles.filterChipActive,
                selectedSeverity === severity && severity !== 'ALL' && {
                  backgroundColor: SEVERITY_COLORS[severity] + '20',
                  borderColor: SEVERITY_COLORS[severity],
                },
              ]}
              onPress={() => setSelectedSeverity(severity)}
            >
              <Text style={[
                styles.filterChipText,
                selectedSeverity === severity && styles.filterChipTextActive,
                selectedSeverity === severity && severity !== 'ALL' && {
                  color: SEVERITY_COLORS[severity],
                },
              ]}>
                {severity}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Status:</Text>
        <View style={styles.filtersRow}>
          {(['ALL', 'REPORTED', 'INVESTIGATING', 'RESOLVED', 'CLOSED', 'ESCALATED'] as const).map((status) => (
            <TouchableOpacity
              key={status}
              style={[styles.filterChip, selectedStatus === status && styles.filterChipActive]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text style={[styles.filterChipText, selectedStatus === status && styles.filterChipTextActive]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Incidents List */}
      <FlatList
        data={data?.incidents || []}
        renderItem={renderIncident}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="alert-circle-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No incidents found</Text>
          </View>
        }
      />

      {/* Create Incident Modal */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Incident</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Type:</Text>
            <View style={styles.typeOptions}>
              {INCIDENT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeOption,
                    newIncident.type === type.value && styles.typeOptionSelected,
                  ]}
                  onPress={() => setNewIncident({ ...newIncident, type: type.value })}
                >
                  <Ionicons
                    name={type.icon as any}
                    size={16}
                    color={newIncident.type === type.value ? colors.text.inverse : colors.text.secondary}
                  />
                  <Text style={[
                    styles.typeOptionText,
                    newIncident.type === type.value && styles.typeOptionTextSelected,
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.modalLabel}>Severity:</Text>
            <View style={styles.severityOptions}>
              {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as IncidentSeverity[]).map((severity) => (
                <TouchableOpacity
                  key={severity}
                  style={[
                    styles.severityOption,
                    newIncident.severity === severity && styles.severityOptionSelected,
                    newIncident.severity === severity && {
                      backgroundColor: SEVERITY_COLORS[severity] + '20',
                      borderColor: SEVERITY_COLORS[severity],
                    },
                  ]}
                  onPress={() => setNewIncident({ ...newIncident, severity })}
                >
                  <Text style={[
                    styles.severityOptionText,
                    newIncident.severity === severity && { color: SEVERITY_COLORS[severity] },
                  ]}>
                    {severity}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.modalLabel}>Title (required):</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter incident title..."
              placeholderTextColor={colors.text.tertiary}
              value={newIncident.title}
              onChangeText={(text) => setNewIncident({ ...newIncident, title: text })}
            />
            <Text style={styles.modalLabel}>Description (required):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter incident description..."
              placeholderTextColor={colors.text.tertiary}
              value={newIncident.description}
              onChangeText={(text) => setNewIncident({ ...newIncident, description: text })}
              multiline
              numberOfLines={4}
            />
            <Text style={styles.modalLabel}>Case ID (optional):</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter case ID if related..."
              placeholderTextColor={colors.text.tertiary}
              value={newIncident.caseId}
              onChangeText={(text) => setNewIncident({ ...newIncident, caseId: text })}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowCreateModal(false);
                  setNewIncident({
                    type: 'COMPLICATION',
                    severity: 'MEDIUM',
                    title: '',
                    description: '',
                    caseId: '',
                  });
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (newIncident.title && newIncident.description) {
                    createMutation.mutate(newIncident);
                  }
                }}
                disabled={!newIncident.title || !newIncident.description || createMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.m,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
  },
  createButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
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
    paddingHorizontal: spacing.m,
    marginBottom: spacing.s,
  },
  filterLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  filtersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
  },
  filterChip: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  filterChipText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterChipTextActive: {
    color: colors.text.inverse,
  },
  list: {
    padding: spacing.m,
  },
  incidentCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  incidentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.m,
  },
  incidentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  incidentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  incidentDetails: {
    flex: 1,
  },
  incidentTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  incidentType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textTransform: 'capitalize',
  },
  severityBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  severityText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  incidentDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.m,
    lineHeight: 20,
  },
  incidentMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: spacing.xl,
    width: '90%',
    maxWidth: 400,
    maxHeight: '90%',
    ...shadows.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.s,
    marginTop: spacing.m,
  },
  typeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.xs,
  },
  typeOptionSelected: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  typeOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  typeOptionTextSelected: {
    color: colors.text.inverse,
  },
  severityOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  severityOption: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  severityOptionSelected: {
    borderWidth: 2,
  },
  severityOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  modalInput: {
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
    marginBottom: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  modalTextArea: {
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
    marginBottom: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.m,
    marginTop: spacing.m,
  },
  modalButton: {
    flex: 1,
    padding: spacing.m,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary.DEFAULT,
  },
  modalButtonSecondary: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  modalButtonTextPrimary: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  modalButtonTextSecondary: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
});
