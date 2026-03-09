/**
 * Hospital App - Cases Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { casesService, HospitalCase } from '../../services/api/cases';
import { doctorsService } from '../../services/api/doctors';
import { assignmentsService } from '../../services/api/assignments';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo, useEffect } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';
import { PremiumCard } from '../../components/PremiumCard';
import { PremiumButton } from '../../components/PremiumButton';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';

type SortOption = 'date-desc' | 'date-asc' | 'status' | 'patient' | 'treatment';
type FilterState = {
  treatmentType: string;
  country: string;
  dateFrom: string;
  dateTo: string;
  search: string;
  searchField: 'all' | 'patient' | 'reference' | 'treatment';
  priority: string;
  assignedDoctor: string;
  revenueMin: string;
  revenueMax: string;
  caseAge: string;
  paymentStatus: string;
  urgency: string;
};
type ExportFormat = 'csv' | 'pdf' | 'excel';
type BulkAction = 'status' | 'assign' | 'export' | null;

const TREATMENT_TYPES = [
  'Cardiac Surgery',
  'Orthopedic Surgery',
  'Cosmetic Surgery',
  'Dental Treatment',
  'Cancer Treatment',
  'Fertility Treatment',
  'Bariatric Surgery',
  'Eye Surgery',
  'Neurological Treatment',
  'General Consultation',
];

const COUNTRIES = [
  'India',
  'Thailand',
  'Singapore',
  'Malaysia',
  'Turkey',
  'Mexico',
  'Costa Rica',
  'United States',
  'United Kingdom',
  'Germany',
  'South Korea',
  'Other',
];

export default function CasesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const [selectedCases, setSelectedCases] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');
  const [bulkAction, setBulkAction] = useState<BulkAction>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [savedSearches, setSavedSearches] = useState<string[]>([]);
  const [savedFilterPresets, setSavedFilterPresets] = useState<Array<{ name: string; filters: FilterState }>>([]);
  const [showSavePresetModal, setShowSavePresetModal] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    treatmentType: 'all',
    country: 'all',
    dateFrom: '',
    dateTo: '',
    search: '',
    searchField: 'all',
    priority: 'all',
    assignedDoctor: 'all',
    revenueMin: '',
    revenueMax: '',
    caseAge: 'all',
    paymentStatus: 'all',
    urgency: 'all',
  });

  // Load saved searches and filter presets on mount
  useEffect(() => {
    AsyncStorage.getItem('saved_case_searches').then((saved) => {
      if (saved) {
        setSavedSearches(JSON.parse(saved));
      }
    });
    AsyncStorage.getItem('saved_case_filter_presets').then((saved) => {
      if (saved) {
        setSavedFilterPresets(JSON.parse(saved));
      }
    });
  }, []);

  // Fetch doctors for assignment
  const { data: doctorsData } = useQuery({
    queryKey: ['hospital-doctors'],
    queryFn: () => doctorsService.getAll(),
    enabled: showAssignModal,
  });

  const queryParams = useMemo(() => {
    const params: any = {};
    if (statusFilter !== 'all') params.status = statusFilter;
    if (filters.treatmentType !== 'all') params.treatmentType = filters.treatmentType;
    if (filters.country !== 'all') params.country = filters.country;
    if (filters.dateFrom) params.dateFrom = filters.dateFrom;
    if (filters.dateTo) params.dateTo = filters.dateTo;
    if (filters.search) {
      params.search = filters.search;
      if (filters.searchField !== 'all') {
        params.searchField = filters.searchField;
      }
    }
    if (filters.priority !== 'all') params.priority = filters.priority;
    if (filters.assignedDoctor !== 'all') params.assignedDoctor = filters.assignedDoctor;
    if (filters.revenueMin) params.revenueMin = filters.revenueMin;
    if (filters.revenueMax) params.revenueMax = filters.revenueMax;
    if (filters.caseAge !== 'all') params.caseAge = filters.caseAge;
    if (filters.paymentStatus !== 'all') params.paymentStatus = filters.paymentStatus;
    if (filters.urgency !== 'all') params.urgency = filters.urgency;
    return params;
  }, [statusFilter, filters]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-cases', queryParams],
    queryFn: () => casesService.getAll(queryParams),
  });

  // Enhanced search filtering
  const filteredCases = useMemo(() => {
    if (!data?.cases) return [];
    let cases = [...data.cases];

    // Apply advanced search
    if (filters.search && filters.searchField !== 'all') {
      const searchLower = filters.search.toLowerCase();
      cases = cases.filter(caseItem => {
        switch (filters.searchField) {
          case 'patient':
            return caseItem.patient?.name?.toLowerCase().includes(searchLower);
          case 'reference':
            return caseItem.caseReference?.toLowerCase().includes(searchLower);
          case 'treatment':
            return caseItem.treatmentType?.toLowerCase().includes(searchLower);
          default:
            return true;
        }
      });
    }

    return cases;
  }, [data?.cases, filters.search, filters.searchField]);

  const sortedCases = useMemo(() => {
    const cases = [...filteredCases];

    switch (sortOption) {
      case 'date-desc':
        return cases.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      case 'date-asc':
        return cases.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
      case 'status':
        return cases.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
      case 'patient':
        return cases.sort((a, b) => (a.patient?.name || '').localeCompare(b.patient?.name || ''));
      case 'treatment':
        return cases.sort((a, b) => (a.treatmentType || '').localeCompare(b.treatmentType || ''));
      default:
        return cases;
    }
  }, [filteredCases, sortOption]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const toggleSelection = (caseId: string) => {
    const newSelection = new Set(selectedCases);
    if (newSelection.has(caseId)) {
      newSelection.delete(caseId);
    } else {
      newSelection.add(caseId);
    }
    setSelectedCases(newSelection);
    if (newSelection.size === 0) {
      setIsSelectionMode(false);
    }
  };

  const selectAll = () => {
    if (selectedCases.size === sortedCases.length) {
      setSelectedCases(new Set());
    } else {
      setSelectedCases(new Set(sortedCases.map(c => c.id)));
    }
  };

  const clearFilters = () => {
    setFilters({
      treatmentType: 'all',
      country: 'all',
      dateFrom: '',
      dateTo: '',
      search: '',
      searchField: 'all',
      priority: 'all',
      assignedDoctor: 'all',
      revenueMin: '',
      revenueMax: '',
      caseAge: 'all',
      paymentStatus: 'all',
      urgency: 'all',
    });
  };

  const saveFilterPreset = async () => {
    if (!presetName.trim()) {
      Alert.alert('Error', 'Please enter a name for the filter preset');
      return;
    }
    const newPreset = { name: presetName.trim(), filters: { ...filters } };
    const updatedPresets = [...savedFilterPresets, newPreset];
    setSavedFilterPresets(updatedPresets);
    await AsyncStorage.setItem('saved_case_filter_presets', JSON.stringify(updatedPresets));
    setShowSavePresetModal(false);
    setPresetName('');
    Alert.alert('Success', 'Filter preset saved');
  };

  const loadFilterPreset = (preset: { name: string; filters: FilterState }) => {
    setFilters(preset.filters);
    setShowAdvancedFilters(false);
  };

  const deleteFilterPreset = async (index: number) => {
    const updatedPresets = savedFilterPresets.filter((_, i) => i !== index);
    setSavedFilterPresets(updatedPresets);
    await AsyncStorage.setItem('saved_case_filter_presets', JSON.stringify(updatedPresets));
  };

  const clearFiltersOld = () => {
    setFilters({
      treatmentType: 'all',
      country: 'all',
      dateFrom: '',
      dateTo: '',
      search: '',
      searchField: 'all',
      priority: 'all',
      assignedDoctor: 'all',
      revenueMin: '',
      revenueMax: '',
      caseAge: 'all',
      paymentStatus: 'all',
      urgency: 'all',
    });
  };

  const saveSearch = () => {
    if (!filters.search) return;
    const searchName = `Search: ${filters.search.substring(0, 20)}`;
    const updated = [...savedSearches, searchName];
    setSavedSearches(updated);
    AsyncStorage.setItem('saved_case_searches', JSON.stringify(updated));
    Alert.alert('Success', 'Search saved');
  };

  const loadSavedSearch = (search: string) => {
    // Extract search term from saved search name
    const searchTerm = search.replace('Search: ', '');
    setFilters({ ...filters, search: searchTerm });
  };

  const hasActiveFilters = filters.treatmentType !== 'all' ||
    filters.country !== 'all' ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.search ||
    filters.searchField !== 'all';

  // Bulk status update mutation
  const bulkStatusMutation = useMutation({
    mutationFn: ({ caseIds, status }: { caseIds: string[]; status: string }) =>
      casesService.bulkUpdateStatus(caseIds, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-cases'] });
      Alert.alert('Success', 'Cases updated successfully');
      setSelectedCases(new Set());
      setIsSelectionMode(false);
      setShowStatusModal(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update cases');
    },
  });

  // Bulk assign doctor mutation
  const bulkAssignMutation = useMutation({
    mutationFn: async ({ caseIds, doctorId }: { caseIds: string[]; doctorId: string }) => {
      // Assign doctor to each case using authenticated API client
      await Promise.all(
        caseIds.map(caseId =>
          assignmentsService.create(caseId, { doctorId, role: 'PRIMARY' })
        )
      );
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-cases'] });
      Alert.alert('Success', 'Doctors assigned successfully');
      setSelectedCases(new Set());
      setIsSelectionMode(false);
      setShowAssignModal(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to assign doctors');
    },
  });

  const exportToCSV = async (casesToExport: HospitalCase[]) => {
    try {
      const headers = ['Case Reference', 'Treatment Type', 'Patient Name', 'Status', 'Country', 'City', 'Created Date', 'Quotes Count'];
      const rows = casesToExport.map(caseItem => [
        caseItem.caseReference || '',
        caseItem.treatmentType || '',
        caseItem.patient?.name || '',
        caseItem.status || '',
        caseItem.destinationCountry || '',
        caseItem.destinationCity || '',
        caseItem.createdAt ? new Date(caseItem.createdAt).toLocaleDateString() : '',
        (caseItem.quotes?.length || 0).toString(),
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      ].join('\n');

      const fileName = `cases_export_${new Date().toISOString().split('T')[0]}.csv`;
      const FS = FileSystem as any;
      const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${fileName}`;

      await FS.writeAsStringAsync(fileUri, csvContent, {
        encoding: FS.EncodingType?.UTF8 ?? 'utf8',
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Cases',
        });
      } else {
        Alert.alert('Export Complete', `File saved to: ${fileUri}`);
      }
    } catch (error: any) {
      console.error('Export error:', error);
      Alert.alert('Export Error', error.message || 'Failed to export cases. Please ensure file system permissions are granted.');
    }
  };

  const exportToPDF = async (casesToExport: HospitalCase[]) => {
    try {
      // Try API export first
      const caseIds = casesToExport.map(c => c.id);
      try {
        const base64Data = await casesService.exportCases(caseIds, 'pdf');
        const fileName = `cases_export_${new Date().toISOString().split('T')[0]}.pdf`;
        const FS2 = FileSystem as any;
        const fileUri = `${FS2.documentDirectory ?? FS2.cacheDirectory ?? ''}${fileName}`;
        await FS2.writeAsStringAsync(fileUri, base64Data, {
          encoding: FS2.EncodingType?.Base64 ?? 'base64',
        });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, { mimeType: 'application/pdf' });
        }
      } catch {
        // Fallback: Generate simple PDF-like text file
        const pdfContent = casesToExport.map(c => 
          `${c.caseReference} | ${c.treatmentType} | ${c.patient?.name} | ${c.status}`
        ).join('\n');
        const fileName = `cases_export_${new Date().toISOString().split('T')[0]}.txt`;
        const FS3 = FileSystem as any;
        const fileUri = `${FS3.documentDirectory ?? FS3.cacheDirectory ?? ''}${fileName}`;
        await FS3.writeAsStringAsync(fileUri, pdfContent, {
          encoding: FS3.EncodingType?.UTF8 ?? 'utf8',
        });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri);
        }
      }
    } catch (error: any) {
      Alert.alert('Export Error', error.message || 'Failed to export PDF');
    }
  };

  const exportToExcel = async (casesToExport: HospitalCase[]) => {
    try {
      // Try API export first
      const caseIds = casesToExport.map(c => c.id);
      try {
        const base64Data = await casesService.exportCases(caseIds, 'excel');
        const fileName = `cases_export_${new Date().toISOString().split('T')[0]}.xlsx`;
        const FS4 = FileSystem as any;
        const fileUri = `${FS4.documentDirectory ?? FS4.cacheDirectory ?? ''}${fileName}`;
        await FS4.writeAsStringAsync(fileUri, base64Data, {
          encoding: FS4.EncodingType?.Base64 ?? 'base64',
        });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, { mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        }
      } catch {
        // Fallback to CSV
        await exportToCSV(casesToExport);
      }
    } catch (error: any) {
      Alert.alert('Export Error', error.message || 'Failed to export Excel');
    }
  };

  const handleExport = async (format: ExportFormat, casesToExport: HospitalCase[]) => {
    switch (format) {
      case 'csv':
        await exportToCSV(casesToExport);
        break;
      case 'pdf':
        await exportToPDF(casesToExport);
        break;
      case 'excel':
        await exportToExcel(casesToExport);
        break;
    }
  };

  const handleBulkExport = () => {
    if (selectedCases.size === 0) {
      Alert.alert('No Selection', 'Please select cases to export');
      return;
    }
    setShowExportModal(true);
  };

  const handleExportAll = () => {
    setShowExportModal(true);
  };

  const confirmBulkExport = () => {
    const casesToExport = selectedCases.size > 0
      ? sortedCases.filter(c => selectedCases.has(c.id))
      : sortedCases;
    handleExport(exportFormat, casesToExport);
    setShowExportModal(false);
    if (selectedCases.size > 0) {
      setSelectedCases(new Set());
      setIsSelectionMode(false);
    }
  };

  const handleBulkStatusUpdate = () => {
    if (selectedCases.size === 0) {
      Alert.alert('No Selection', 'Please select cases to update');
      return;
    }
    setShowStatusModal(true);
  };

  const confirmBulkStatusUpdate = () => {
    if (!selectedStatus) {
      Alert.alert('Error', 'Please select a status');
      return;
    }
    bulkStatusMutation.mutate({
      caseIds: Array.from(selectedCases),
      status: selectedStatus,
    });
  };

  const handleBulkAssign = () => {
    if (selectedCases.size === 0) {
      Alert.alert('No Selection', 'Please select cases to assign');
      return;
    }
    setShowAssignModal(true);
  };

  const confirmBulkAssign = () => {
    if (!selectedDoctor) {
      Alert.alert('Error', 'Please select a doctor');
      return;
    }
    bulkAssignMutation.mutate({
      caseIds: Array.from(selectedCases),
      doctorId: selectedDoctor,
    });
  };

  const getStatusIcon = (status: string) => {
    const statusMap: Record<string, string> = {
      'NEW_REQUEST': 'add-circle',
      'PENDING_ASSIGNMENT': 'time',
      'UNDER_REVIEW': 'eye',
      'ADDITIONAL_INFO_REQUESTED': 'document-text',
      'OPINION_SUBMITTED': 'checkmark-circle',
      'ESTIMATE_SUBMITTED': 'receipt',
      'PATIENT_CONFIRMED': 'checkmark-done',
      'ADMISSION_SCHEDULED': 'calendar',
      'TREATMENT_ONGOING': 'medical',
      'DISCHARGED': 'exit',
      'FOLLOW_UP': 'refresh',
      'CLOSED': 'lock-closed',
    };
    return statusMap[status] || 'ellipse';
  };

  const renderCaseItem = ({ item }: { item: HospitalCase }) => {
    const isSelected = selectedCases.has(item.id);
    const statusIcon = getStatusIcon(item.status);

    return (
      <TouchableOpacity
        onPress={() => {
          if (isSelectionMode) {
            toggleSelection(item.id);
          } else {
            router.push(`/(pages)/cases/${item.id}`);
          }
        }}
        onLongPress={() => {
          if (!isSelectionMode) {
            setIsSelectionMode(true);
            setSelectedCases(new Set([item.id]));
          }
        }}
        activeOpacity={0.7}
      >
        <PremiumCard
          variant={isSelected ? 'elevated' : 'default'}
          style={[
            styles.caseCard,
            isSelected && styles.caseCardSelected,
            isSelectionMode && styles.caseCardSelectable,
          ]}
        >
          {isSelectionMode && (
            <View style={styles.checkboxContainer}>
              <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
              </View>
            </View>
          )}
          <View style={styles.caseContent}>
            <View style={styles.caseHeader}>
              <View style={styles.caseInfo}>
                <View style={styles.caseTitleRow}>
                  <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(item.status) }]} />
                  <Text style={styles.caseTitle} numberOfLines={1}>{item.treatmentType || 'Medical Case'}</Text>
                </View>
                <View style={styles.caseRefRow}>
                  <Ionicons name="document-text" size={12} color={colors.text.tertiary} />
                  <Text style={styles.caseRef}>Ref: {item.caseReference}</Text>
                </View>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                <Ionicons name={statusIcon as any} size={14} color={getStatusColor(item.status)} style={styles.statusIcon} />
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                  {item.status.replace(/_/g, ' ')}
                </Text>
              </View>
            </View>

            {item.status === 'PENDING_ASSIGNMENT' && item.sla && (
              <View style={[styles.slaIndicator, item.sla.isFlagged && styles.slaFlagged]}>
                <View style={[styles.slaIconContainer, item.sla.isFlagged && styles.slaIconContainerFlagged]}>
                  <Ionicons
                    name={item.sla.isFlagged ? "alert-circle" : "time-outline"}
                    size={16}
                    color={item.sla.isFlagged ? colors.status.error : colors.status.warning}
                  />
                </View>
                <Text style={[styles.slaText, { color: item.sla.isFlagged ? colors.status.error : colors.status.warning }]}>
                  {item.sla.isFlagged ? 'SLA BREACHED' : 'Response Due: 23h 48m'}
                </Text>
              </View>
            )}

            <View style={styles.caseDetails}>
              <View style={styles.caseDetailRow}>
                <View style={[styles.iconContainer, styles.iconContainerPrimary]}>
                  <Ionicons name="person" size={16} color={colors.primary.DEFAULT} />
                </View>
                <Text style={styles.caseDetailText} numberOfLines={1}>
                  {item.status === 'PENDING_ASSIGNMENT' ? item.patient?.id : item.patient?.name}
                  {item.patient?.age && ` (${item.patient.age}${item.patient.gender ? `, ${item.patient.gender}` : ''})`}
                </Text>

                {item.destinationCity && (
                  <>
                    <View style={styles.detailSeparator} />
                    <View style={[styles.iconContainer, styles.iconContainerSecondary]}>
                      <Ionicons name="location" size={16} color={colors.secondary.DEFAULT} />
                    </View>
                    <Text style={styles.caseDetailText} numberOfLines={1}>{item.destinationCity}</Text>
                  </>
                )}
              </View>
            </View>

            <View style={styles.cardFooter}>
              <View style={styles.footerItem}>
                <View style={styles.footerIconContainer}>
                  <Ionicons name="document-text" size={16} color={colors.primary.DEFAULT} />
                </View>
                <Text style={styles.footerText}>
                  {item.quotes?.length || 0} {item.quotes?.length === 1 ? 'quote' : 'quotes'}
                </Text>
              </View>
              <View style={styles.footerItem}>
                <View style={styles.footerIconContainer}>
                  <Ionicons name="calendar" size={16} color={colors.text.tertiary} />
                </View>
                <Text style={styles.footerText}>
                  {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
              </View>
            </View>
          </View>
        </PremiumCard>
      </TouchableOpacity>
    );
  };

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; bgColor: string }> = {
      'NEW_REQUEST': { color: colors.status.info, bgColor: colors.status.info + '20' },
      'PENDING_ASSIGNMENT': { color: colors.status.warning, bgColor: colors.status.warning + '20' },
      'UNDER_REVIEW': { color: colors.primary[100], bgColor: colors.primary.subtle },
      'ADDITIONAL_INFO_REQUESTED': { color: colors.primary[100], bgColor: colors.primary.subtle },
      'OPINION_SUBMITTED': { color: colors.primary.DEFAULT, bgColor: colors.primary.subtle },
      'ESTIMATE_SUBMITTED': { color: colors.primary.DEFAULT, bgColor: colors.primary.subtle },
      'PATIENT_CONFIRMED': { color: colors.status.success, bgColor: colors.status.success + '20' },
      'ADMISSION_SCHEDULED': { color: colors.status.success, bgColor: colors.status.success + '20' },
      'TREATMENT_ONGOING': { color: colors.primary.DEFAULT, bgColor: colors.primary.subtle },
      'DISCHARGED': { color: colors.gray[400], bgColor: colors.gray[100] },
      'FOLLOW_UP': { color: colors.gray[400], bgColor: colors.gray[100] },
      'CLOSED': { color: colors.text.primary, bgColor: colors.gray[200] },
    };
    return configs[status] || { color: colors.text.secondary, bgColor: colors.gray[100] };
  };

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Requests', value: 'PENDING_ASSIGNMENT' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Completed', value: 'COMPLETED' },
  ];

  const sortOptions = [
    { label: 'Date (Newest)', value: 'date-desc' as SortOption },
    { label: 'Date (Oldest)', value: 'date-asc' as SortOption },
    { label: 'Status', value: 'status' as SortOption },
    { label: 'Patient Name', value: 'patient' as SortOption },
    { label: 'Treatment Type', value: 'treatment' as SortOption },
  ];

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading cases...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.status.error} />
          <Text style={styles.errorTitle}>Error loading cases</Text>
          <Text style={styles.errorMessage}>
            {error instanceof Error ? error.message : 'Unable to load cases. Please check your connection.'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Ionicons name="refresh" size={20} color={colors.text.inverse} />
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <View style={styles.filters}>
          {statusFilters.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterButton,
                statusFilter === filter.value && styles.filterButtonActive,
              ]}
              onPress={() => setStatusFilter(filter.value)}
            >
              <Text
                style={[
                  styles.filterText,
                  statusFilter === filter.value && styles.filterTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, hasActiveFilters && styles.actionButtonActive]}
            onPress={() => setShowAdvancedFilters(true)}
          >
            <Ionicons name="filter" size={20} color={hasActiveFilters ? '#fff' : colors.text.secondary} />
            {hasActiveFilters && <View style={styles.activeIndicator} />}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowSortModal(true)}
          >
            <Ionicons name="swap-vertical" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setIsSelectionMode(!isSelectionMode)}
          >
            <Ionicons name={isSelectionMode ? "close" : "checkbox"} size={20} color={colors.text.secondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setShowExportModal(true);
            }}
          >
            <Ionicons name="download-outline" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bulk Actions Bar */}
      {isSelectionMode && (
        <View style={styles.bulkActionsBar}>
          <TouchableOpacity style={styles.bulkSelectAll} onPress={selectAll}>
            <Ionicons
              name={selectedCases.size === sortedCases.length ? "checkbox" : "square-outline"}
              size={20}
              color="#fff"
            />
            <Text style={styles.bulkActionText}>
              {selectedCases.size === sortedCases.length ? 'Deselect All' : 'Select All'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.bulkActionCount}>{selectedCases.size} selected</Text>
          <View style={styles.bulkButtonGroup}>
            <TouchableOpacity
              style={[styles.bulkActionIconButton, selectedCases.size === 0 && styles.bulkActionIconButtonDisabled]}
              onPress={handleBulkStatusUpdate}
              disabled={selectedCases.size === 0}
            >
              <Ionicons name="flag-outline" size={18} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bulkActionIconButton, selectedCases.size === 0 && styles.bulkActionIconButtonDisabled]}
              onPress={handleBulkAssign}
              disabled={selectedCases.size === 0}
            >
              <Ionicons name="person-add-outline" size={18} color="#fff" />
            </TouchableOpacity>
            <PremiumButton
              title="Export"
              onPress={handleBulkExport}
              size="sm"
              variant="secondary"
              disabled={selectedCases.size === 0}
              style={styles.bulkButton}
            />
          </View>
        </View>
      )}

      <FlatList
        data={sortedCases}
        renderItem={renderCaseItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="folder-open-outline" size={64} color={colors.text.tertiary} />
            </View>
            <Text style={styles.emptyTitle}>No cases found</Text>
            <Text style={styles.emptyText}>
              {hasActiveFilters 
                ? 'Try adjusting your filters to see more results'
                : 'Cases will appear here once they are assigned to your hospital'}
            </Text>
            {hasActiveFilters && (
              <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters}>
                <Ionicons name="close-circle" size={16} color={colors.primary.DEFAULT} />
                <Text style={styles.clearFiltersText}>Clear Filters</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* Advanced Filters Modal */}
      <Modal
        visible={showAdvancedFilters}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAdvancedFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Advanced Filters</Text>
              <TouchableOpacity onPress={() => setShowAdvancedFilters(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.filterGroup}>
                <View style={styles.filterHeader}>
                  <Text style={styles.filterLabel}>Search</Text>
                  {filters.search && (
                    <TouchableOpacity onPress={saveSearch} style={styles.saveSearchButton}>
                      <Ionicons name="bookmark-outline" size={16} color={colors.primary.DEFAULT} />
                      <Text style={styles.saveSearchText}>Save</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <TextInput
                  style={styles.filterInput}
                  placeholder="Search cases..."
                  value={filters.search}
                  onChangeText={(text) => setFilters({ ...filters, search: text })}
                />
                <View style={styles.searchFieldButtons}>
                  {(['all', 'patient', 'reference', 'treatment'] as const).map((field) => (
                    <TouchableOpacity
                      key={field}
                      style={[
                        styles.searchFieldButton,
                        filters.searchField === field && styles.searchFieldButtonActive,
                      ]}
                      onPress={() => setFilters({ ...filters, searchField: field })}
                    >
                      <Text
                        style={[
                          styles.searchFieldButtonText,
                          filters.searchField === field && styles.searchFieldButtonTextActive,
                        ]}
                      >
                        {field === 'all' ? 'All Fields' : field.charAt(0).toUpperCase() + field.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {savedSearches.length > 0 && (
                  <View style={styles.savedSearchesContainer}>
                    <Text style={styles.savedSearchesLabel}>Saved Searches:</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {savedSearches.map((search, idx) => (
                        <TouchableOpacity
                          key={idx}
                          style={styles.savedSearchChip}
                          onPress={() => loadSavedSearch(search)}
                        >
                          <Text style={styles.savedSearchChipText}>{search}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Treatment Type</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips}>
                  <TouchableOpacity
                    style={[styles.filterChip, filters.treatmentType === 'all' && styles.filterChipActive]}
                    onPress={() => setFilters({ ...filters, treatmentType: 'all' })}
                  >
                    <Text style={[styles.filterChipText, filters.treatmentType === 'all' && styles.filterChipTextActive]}>All</Text>
                  </TouchableOpacity>
                  {TREATMENT_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.filterChip, filters.treatmentType === type && styles.filterChipActive]}
                      onPress={() => setFilters({ ...filters, treatmentType: type })}
                    >
                      <Text style={[styles.filterChipText, filters.treatmentType === type && styles.filterChipTextActive]}>{type}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Country</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips}>
                  <TouchableOpacity
                    style={[styles.filterChip, filters.country === 'all' && styles.filterChipActive]}
                    onPress={() => setFilters({ ...filters, country: 'all' })}
                  >
                    <Text style={[styles.filterChipText, filters.country === 'all' && styles.filterChipTextActive]}>All</Text>
                  </TouchableOpacity>
                  {COUNTRIES.map((country) => (
                    <TouchableOpacity
                      key={country}
                      style={[styles.filterChip, filters.country === country && styles.filterChipActive]}
                      onPress={() => setFilters({ ...filters, country })}
                    >
                      <Text style={[styles.filterChipText, filters.country === country && styles.filterChipTextActive]}>{country}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Date From</Text>
                <TextInput
                  style={styles.filterInput}
                  placeholder="YYYY-MM-DD"
                  value={filters.dateFrom}
                  onChangeText={(text) => setFilters({ ...filters, dateFrom: text })}
                />
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Date To</Text>
                <TextInput
                  style={styles.filterInput}
                  placeholder="YYYY-MM-DD"
                  value={filters.dateTo}
                  onChangeText={(text) => setFilters({ ...filters, dateTo: text })}
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.modalButtonSecondary} onPress={clearFilters}>
                <Text style={styles.modalButtonTextSecondary}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={() => setShowAdvancedFilters(false)}
              >
                <Text style={styles.modalButtonTextPrimary}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Sort Modal */}
      <Modal
        visible={showSortModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSortModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort By</Text>
              <TouchableOpacity onPress={() => setShowSortModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.sortOption,
                    sortOption === option.value && styles.sortOptionActive,
                  ]}
                  onPress={() => {
                    setSortOption(option.value);
                    setShowSortModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      sortOption === option.value && styles.sortOptionTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {sortOption === option.value && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Export Format Modal */}
      <Modal
        visible={showExportModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowExportModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Export Format</Text>
              <TouchableOpacity onPress={() => setShowExportModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {(['csv', 'pdf', 'excel'] as ExportFormat[]).map((format) => (
                <TouchableOpacity
                  key={format}
                  style={[
                    styles.sortOption,
                    exportFormat === format && styles.sortOptionActive,
                  ]}
                  onPress={() => setExportFormat(format)}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      exportFormat === format && styles.sortOptionTextActive,
                    ]}
                  >
                    {format.toUpperCase()}
                  </Text>
                  {exportFormat === format && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={confirmBulkExport}
              >
                <Text style={styles.modalButtonTextPrimary}>Export</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bulk Status Update Modal */}
      <Modal
        visible={showStatusModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Status</Text>
              <TouchableOpacity onPress={() => setShowStatusModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Select Status</Text>
              {statusFilters.filter(f => f.value !== 'all').map((filter) => (
                <TouchableOpacity
                  key={filter.value}
                  style={[
                    styles.sortOption,
                    selectedStatus === filter.value && styles.sortOptionActive,
                  ]}
                  onPress={() => setSelectedStatus(filter.value)}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      selectedStatus === filter.value && styles.sortOptionTextActive,
                    ]}
                  >
                    {filter.label}
                  </Text>
                  {selectedStatus === filter.value && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={() => setShowStatusModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButtonPrimary, !selectedStatus && styles.modalButtonDisabled]}
                onPress={confirmBulkStatusUpdate}
                disabled={!selectedStatus || bulkStatusMutation.isPending}
              >
                {bulkStatusMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalButtonTextPrimary}>Update</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Save Filter Preset Modal */}
      <Modal
        visible={showSavePresetModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSavePresetModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Save Filter Preset</Text>
              <TouchableOpacity onPress={() => setShowSavePresetModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.filterLabel}>Preset Name</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="e.g., High Priority Cases"
                value={presetName}
                onChangeText={setPresetName}
                autoFocus
              />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={() => setShowSavePresetModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={saveFilterPreset}
              >
                <Text style={styles.modalButtonTextPrimary}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bulk Assign Doctor Modal */}
      <Modal
        visible={showAssignModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign Doctor</Text>
              <TouchableOpacity onPress={() => setShowAssignModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Select Doctor</Text>
              {doctorsData?.doctors.map((doctor) => (
                <TouchableOpacity
                  key={doctor.id}
                  style={[
                    styles.sortOption,
                    selectedDoctor === doctor.id && styles.sortOptionActive,
                  ]}
                  onPress={() => setSelectedDoctor(doctor.id)}
                >
                  <View style={styles.doctorOptionContent}>
                    <Text
                      style={[
                        styles.sortOptionText,
                        selectedDoctor === doctor.id && styles.sortOptionTextActive,
                      ]}
                    >
                      {doctor.name}
                    </Text>
                    <Text style={styles.doctorSpecialty}>{doctor.specialization}</Text>
                  </View>
                  {selectedDoctor === doctor.id && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={() => setShowAssignModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButtonPrimary, !selectedDoctor && styles.modalButtonDisabled]}
                onPress={confirmBulkAssign}
                disabled={!selectedDoctor || bulkAssignMutation.isPending}
              >
                {bulkAssignMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalButtonTextPrimary}>Assign</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    'NEW_REQUEST': colors.status.info,
    'PENDING_ASSIGNMENT': colors.status.warning,
    'UNDER_REVIEW': colors.primary[100],
    'ADDITIONAL_INFO_REQUESTED': colors.primary[100],
    'OPINION_SUBMITTED': colors.primary.DEFAULT,
    'ESTIMATE_SUBMITTED': colors.primary.DEFAULT,
    'PATIENT_CONFIRMED': colors.status.success,
    'ADMISSION_SCHEDULED': colors.status.success,
    'TREATMENT_ONGOING': colors.primary.DEFAULT,
    'DISCHARGED': colors.gray[400],
    'FOLLOW_UP': colors.gray[400],
    'CLOSED': colors.text.primary,
    'ACTIVE': colors.status.info,
    'COMPLETED': colors.gray[400],
  };
  return statusColors[status] || colors.gray[400];
}

// Calculate spacing values that require division
const halfXsSpacing = spacing.xs / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filters: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
  },
  filterButton: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
  },
  filterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterTextActive: {
    color: colors.text.inverse,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.base,
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  actionButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  activeIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.status.error,
  },
  bulkActionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.primary.DEFAULT,
    ...shadows.lg,
  },
  bulkSelectAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bulkActionText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
  bulkActionCount: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    opacity: 0.9,
  },
  bulkButtonGroup: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  bulkButton: {
    minWidth: 80,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  list: {
    padding: spacing.base,
  },
  caseCard: {
    marginBottom: spacing.base,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.light,
    padding: spacing.base,
  },
  caseCardSelectable: {
    paddingLeft: spacing.sm,
  },
  caseCardSelected: {
    borderColor: colors.primary.DEFAULT,
    borderWidth: 2,
    backgroundColor: colors.primary.DEFAULT + '05',
  },
  caseContent: {
    flex: 1,
  },
  checkboxContainer: {
    marginRight: spacing.sm,
    justifyContent: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  caseInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  caseTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  statusIndicator: {
    width: 4,
    height: 20,
    borderRadius: 2,
    marginRight: spacing.sm,
  },
  caseTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  caseRefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  caseRef: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusIcon: {
    marginRight: 2,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  caseDetails: {
    marginBottom: spacing.md,
  },
  caseDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caseDetailText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  detailSeparator: {
    width: 1,
    height: 12,
    backgroundColor: colors.border.light,
    marginHorizontal: spacing.sm,
  },
  iconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  iconContainerPrimary: {
    backgroundColor: colors.primary.subtle,
  },
  iconContainerSecondary: {
    backgroundColor: colors.secondary.subtle,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    marginTop: spacing.xs,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  footerIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  quoteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quoteCountText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.semibold,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  errorContainer: {
    alignItems: 'center',
    padding: spacing.xl,
    maxWidth: 300,
  },
  errorTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  errorMessage: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    ...shadows.sm,
  },
  retryText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  slaIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.status.warning + '10',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    marginBottom: spacing.md,
    alignSelf: 'flex-start',
  },
  slaFlagged: {
    backgroundColor: colors.status.error + '10',
  },
  slaIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.status.warning + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slaIconContainerFlagged: {
    backgroundColor: colors.status.error + '20',
  },
  slaText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 0.3,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xl,
    lineHeight: 20,
  },
  clearFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
  },
  clearFiltersText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  error: {
    color: colors.status.error,
    marginBottom: spacing.base,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.base,
    maxHeight: 400,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: spacing.base,
    padding: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  modalButtonPrimary: {
    flex: 1,
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonSecondary: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonTextPrimary: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  modalButtonTextSecondary: {
    color: colors.text.secondary,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  // Filter Styles
  filterGroup: {
    marginBottom: spacing.lg,
  },
  filterLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  revenueRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  revenueRangeSeparator: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginHorizontal: spacing.xs,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
    gap: spacing.xs,
    marginRight: spacing.xs,
  },
  presetChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  filterInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterChips: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterChipTextActive: {
    color: '#fff',
  },
  // Sort Styles
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.sm,
    backgroundColor: colors.background.secondary,
  },
  sortOptionActive: {
    backgroundColor: 'rgba(17, 118, 110, 0.1)',
  },
  sortOptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  sortOptionTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  // Advanced Search Styles
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  saveSearchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
  },
  saveSearchText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  searchFieldButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  searchFieldButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  searchFieldButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  searchFieldButtonText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  searchFieldButtonTextActive: {
    color: '#fff',
  },
  savedSearchesContainer: {
    marginTop: spacing.md,
  },
  savedSearchesLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  savedSearchChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  savedSearchChipText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  // Bulk Actions Styles
  bulkActionIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bulkActionIconButtonDisabled: {
    opacity: 0.5,
  },
  // Modal Styles
  modalButtonDisabled: {
    opacity: 0.5,
  },
  doctorOptionContent: {
    flex: 1,
  },
  doctorSpecialty: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: halfXsSpacing,
  },
  modalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginVertical: spacing.sm,
  },
});
