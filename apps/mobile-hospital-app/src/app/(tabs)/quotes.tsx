/**
 * Hospital App - Quotes Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { quotesService, Quote } from '@/services/api/quotes';
import { casesService } from '@/services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { PremiumCard } from '@/components/PremiumCard';
import { PremiumButton } from '@/components/PremiumButton';
import { colors, spacing, typography, shadows } from '@/theme';

type SortOption = 'date-desc' | 'date-asc' | 'status' | 'amount-desc' | 'amount-asc' | 'case';
type FilterState = {
  caseId: string;
  dateFrom: string;
  dateTo: string;
  amountMin: string;
  amountMax: string;
};

export default function QuotesScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const [selectedQuotes, setSelectedQuotes] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    caseId: 'all',
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: '',
  });

  // Fetch cases for case filter
  const { data: casesData } = useQuery({
    queryKey: ['hospital-cases-for-filter'],
    queryFn: () => casesService.getAll(),
    enabled: showAdvancedFilters,
  });

  const queryParams = useMemo(() => {
    const params: any = {};
    if (statusFilter !== 'all') params.status = statusFilter;
    if (filters.caseId !== 'all') params.caseId = filters.caseId;
    return params;
  }, [statusFilter, filters.caseId]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-quotes', queryParams],
    queryFn: () => quotesService.getAll(queryParams),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Filter and sort quotes client-side
  const filteredAndSortedQuotes = useMemo(() => {
    if (!data?.quotes) return [];

    let quotes = [...data.quotes];

    // Apply client-side filters
    if (filters.dateFrom) {
      const dateFrom = new Date(filters.dateFrom);
      quotes = quotes.filter(q => new Date(q.createdAt) >= dateFrom);
    }
    if (filters.dateTo) {
      const dateTo = new Date(filters.dateTo);
      dateTo.setHours(23, 59, 59, 999);
      quotes = quotes.filter(q => new Date(q.createdAt) <= dateTo);
    }
    if (filters.amountMin) {
      const amountMin = parseFloat(filters.amountMin);
      if (!isNaN(amountMin)) {
        quotes = quotes.filter(q => (q.costMin || 0) >= amountMin || (q.costMax || 0) >= amountMin);
      }
    }
    if (filters.amountMax) {
      const amountMax = parseFloat(filters.amountMax);
      if (!isNaN(amountMax)) {
        quotes = quotes.filter(q => (q.costMin || 0) <= amountMax || (q.costMax || 0) <= amountMax);
      }
    }

    // Apply sorting
    switch (sortOption) {
      case 'date-desc':
        return quotes.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      case 'date-asc':
        return quotes.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
      case 'status':
        return quotes.sort((a, b) => (a.status || '').localeCompare(b.status || ''));
      case 'amount-desc':
        return quotes.sort((a, b) => {
          const avgA = ((a.costMin || 0) + (a.costMax || 0)) / 2;
          const avgB = ((b.costMin || 0) + (b.costMax || 0)) / 2;
          return avgB - avgA;
        });
      case 'amount-asc':
        return quotes.sort((a, b) => {
          const avgA = ((a.costMin || 0) + (a.costMax || 0)) / 2;
          const avgB = ((b.costMin || 0) + (b.costMax || 0)) / 2;
          return avgA - avgB;
        });
      case 'case':
        return quotes.sort((a, b) => (a.case?.treatmentType || '').localeCompare(b.case?.treatmentType || ''));
      default:
        return quotes;
    }
  }, [data?.quotes, filters, sortOption]);

  const toggleSelection = (quoteId: string) => {
    const newSelection = new Set(selectedQuotes);
    if (newSelection.has(quoteId)) {
      newSelection.delete(quoteId);
    } else {
      newSelection.add(quoteId);
    }
    setSelectedQuotes(newSelection);
    if (newSelection.size === 0) {
      setIsSelectionMode(false);
    }
  };

  const selectAll = () => {
    if (selectedQuotes.size === filteredAndSortedQuotes.length) {
      setSelectedQuotes(new Set());
    } else {
      setSelectedQuotes(new Set(filteredAndSortedQuotes.map(q => q.id)));
    }
  };

  const clearFilters = () => {
    setFilters({
      caseId: 'all',
      dateFrom: '',
      dateTo: '',
      amountMin: '',
      amountMax: '',
    });
  };

  const hasActiveFilters = filters.caseId !== 'all' ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.amountMin ||
    filters.amountMax;

  const exportToCSV = async (quotesToExport: Quote[]) => {
    try {
      const headers = ['Quote ID', 'Procedure Name', 'Case Treatment', 'Patient Name', 'Status', 'Currency', 'Min Amount', 'Max Amount', 'Created Date'];
      const rows = quotesToExport.map(quote => [
        quote.id || '',
        quote.procedureName || '',
        quote.case?.treatmentType || '',
        quote.case?.patient?.name || '',
        quote.status || '',
        quote.currency || '',
        (quote.costMin || 0).toString(),
        (quote.costMax || 0).toString(),
        quote.createdAt ? new Date(quote.createdAt).toLocaleDateString() : '',
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      ].join('\n');

      const fileName = `quotes_export_${new Date().toISOString().split('T')[0]}.csv`;
      const FS = FileSystem as any;
      const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${fileName}`;

      await FS.writeAsStringAsync(fileUri, csvContent, {
        encoding: FS.EncodingType?.UTF8 ?? 'utf8',
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Quotes',
        });
      } else {
        Alert.alert('Export Complete', `File saved to: ${fileUri}`);
      }
    } catch (error: any) {
      console.error('Export error:', error);
      Alert.alert('Export Error', error.message || 'Failed to export quotes. Please ensure file system permissions are granted.');
    }
  };

  const handleBulkExport = () => {
    if (selectedQuotes.size === 0) {
      Alert.alert('No Selection', 'Please select quotes to export');
      return;
    }
    const quotesToExport = filteredAndSortedQuotes.filter(q => selectedQuotes.has(q.id));
    exportToCSV(quotesToExport);
    setSelectedQuotes(new Set());
    setIsSelectionMode(false);
  };

  const handleExportAll = () => {
    exportToCSV(filteredAndSortedQuotes);
  };

  const handleCompareQuotes = () => {
    if (selectedQuotes.size < 2) {
      Alert.alert('Select Quotes', 'Please select at least 2 quotes to compare');
      return;
    }
    const quoteIds = Array.from(selectedQuotes);
    router.push(`/(pages)/quotes/compare?quoteIds=${quoteIds.join(',')}`);
  };

  const renderQuoteItem = ({ item }: { item: Quote }) => {
    const isSelected = selectedQuotes.has(item.id);

    return (
      <TouchableOpacity
        onPress={() => {
          if (isSelectionMode) {
            toggleSelection(item.id);
          } else {
            router.push(`/(pages)/quotes/${item.id}`);
          }
        }}
        onLongPress={() => {
          if (!isSelectionMode) {
            setIsSelectionMode(true);
            setSelectedQuotes(new Set([item.id]));
          }
        }}
        activeOpacity={0.7}
      >
        <PremiumCard
          variant={isSelected ? 'elevated' : 'default'}
          horizontal={true}
          style={[
            styles.quoteCard,
            isSelected && styles.quoteCardSelected,
            isSelectionMode && styles.quoteCardSelectable,
          ]}
        >
          {isSelectionMode && (
            <View style={styles.checkboxContainer}>
              <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                {isSelected && <Ionicons name="checkmark" size={16} color={colors.text.inverse} />}
              </View>
            </View>
          )}
          <View style={styles.quoteContent}>
            <View style={styles.quoteHeader}>
              <View style={styles.quoteInfo}>
                <Text style={styles.quoteTitle} numberOfLines={1}>{item.procedureName || 'Quote'}</Text>
                <View style={styles.caseRow}>
                  <Ionicons name="folder-outline" size={14} color={colors.text.tertiary} />
                  <Text style={styles.quoteCase} numberOfLines={1}>
                    {item.case?.treatmentType || 'N/A'}
                  </Text>
                </View>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}15` }]}>
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
              </View>
            </View>

            <View style={styles.quoteFooter}>
              <View style={styles.quoteAmountContainer}>
                <Text style={styles.amountLabel}>Total Estimate</Text>
                <Text style={styles.amountValue}>
                  {item.currency} {(item.costMin || 0).toLocaleString()} - {(item.costMax || 0).toLocaleString()}
                </Text>
              </View>
              <View style={styles.dateContainer}>
                <Ionicons name="time-outline" size={12} color={colors.text.tertiary} />
                <Text style={styles.quoteDate}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>
        </PremiumCard>
      </TouchableOpacity>
    );
  };

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Accepted', value: 'ACCEPTED' },
    { label: 'Rejected', value: 'REJECTED' },
  ];

  const sortOptions = [
    { label: 'Date (Newest)', value: 'date-desc' as SortOption },
    { label: 'Date (Oldest)', value: 'date-asc' as SortOption },
    { label: 'Status', value: 'status' as SortOption },
    { label: 'Amount (High to Low)', value: 'amount-desc' as SortOption },
    { label: 'Amount (Low to High)', value: 'amount-asc' as SortOption },
    { label: 'Case', value: 'case' as SortOption },
  ];

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading quotes</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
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
            <Ionicons name="filter" size={20} color={hasActiveFilters ? colors.text.inverse : colors.text.secondary} />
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
            onPress={handleExportAll}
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
              name={selectedQuotes.size === filteredAndSortedQuotes.length ? "checkbox" : "square-outline"}
              size={20}
              color={colors.text.inverse}
            />
            <Text style={styles.bulkActionText}>
              {selectedQuotes.size === filteredAndSortedQuotes.length ? 'Deselect All' : 'Select All'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.bulkActionCount}>{selectedQuotes.size} selected</Text>
          <View style={styles.bulkButtonGroup}>
            {selectedQuotes.size >= 2 && (
              <PremiumButton
                title="Compare"
                onPress={handleCompareQuotes}
                size="sm"
                variant="secondary"
                style={styles.bulkButton}
              />
            )}
            <PremiumButton
              title="Export"
              onPress={handleBulkExport}
              size="sm"
              variant="secondary"
              disabled={selectedQuotes.size === 0}
              style={styles.bulkButton}
            />
          </View>
        </View>
      )}

      <FlatList
        data={filteredAndSortedQuotes}
        renderItem={renderQuoteItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No quotes found</Text>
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
                <Text style={styles.filterLabel}>Case</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterChips}>
                  <TouchableOpacity
                    style={[styles.filterChip, filters.caseId === 'all' && styles.filterChipActive]}
                    onPress={() => setFilters({ ...filters, caseId: 'all' })}
                  >
                    <Text style={[styles.filterChipText, filters.caseId === 'all' && styles.filterChipTextActive]}>All</Text>
                  </TouchableOpacity>
                  {casesData?.cases?.map((caseItem) => (
                    <TouchableOpacity
                      key={caseItem.id}
                      style={[styles.filterChip, filters.caseId === caseItem.id && styles.filterChipActive]}
                      onPress={() => setFilters({ ...filters, caseId: caseItem.id })}
                    >
                      <Text style={[styles.filterChipText, filters.caseId === caseItem.id && styles.filterChipTextActive]}>
                        {caseItem.treatmentType || caseItem.caseReference}
                      </Text>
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
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Min Amount</Text>
                <TextInput
                  style={styles.filterInput}
                  placeholder="0"
                  value={filters.amountMin}
                  onChangeText={(text) => setFilters({ ...filters, amountMin: text })}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Max Amount</Text>
                <TextInput
                  style={styles.filterInput}
                  placeholder="0"
                  value={filters.amountMax}
                  onChangeText={(text) => setFilters({ ...filters, amountMax: text })}
                  keyboardType="numeric"
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <PremiumButton
                title="Clear Filters"
                onPress={clearFilters}
                variant="outline"
                style={{ flex: 1 }}
              />
              <PremiumButton
                title="Apply Filters"
                onPress={() => setShowAdvancedFilters(false)}
                variant="primary"
                style={{ flex: 1 }}
              />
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
    </View>
  );
}

function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    PENDING: colors.status.warning,
    ACCEPTED: colors.status.success,
    REJECTED: colors.status.error,
  };
  return statusColors[status] || colors.gray[400];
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
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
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
  quoteCard: {
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  quoteCardSelectable: {
    paddingLeft: spacing.sm,
  },
  quoteCardSelected: {
    borderColor: colors.primary.DEFAULT,
    borderWidth: 2,
    backgroundColor: colors.primary.DEFAULT + '05',
  },
  quoteContent: {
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
  quoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  quoteInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  quoteTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  caseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quoteCase: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  quoteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  quoteAmountContainer: {
    flex: 1,
  },
  amountLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  amountValue: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quoteDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    marginTop: spacing.base,
  },
  error: {
    color: colors.status.error,
    marginBottom: spacing.base,
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 12,
    ...shadows.md,
  },
  retryText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
  bulkActionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.primary.DEFAULT,
    gap: spacing.sm,
    ...shadows.lg,
  },
  bulkSelectAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bulkActionText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
  bulkActionCount: {
    color: colors.text.inverse,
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
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    ...shadows.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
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
    color: colors.text.inverse,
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
    color: colors.text.inverse,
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
});
