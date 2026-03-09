/**
 * Hospital App - Export to Accounting Screen
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { financeService } from '../../../../services/api/finance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function ExportToAccountingScreen() {
  const [format, setFormat] = useState<'CSV' | 'XLSX' | 'JSON' | 'QUICKBOOKS' | 'XERO'>('CSV');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includePayments, setIncludePayments] = useState(true);
  const [includeSettlements, setIncludeSettlements] = useState(true);
  const [includeInvoices, setIncludeInvoices] = useState(true);

  const exportMutation = useMutation({
    mutationFn: (params: any) => financeService.exportToAccounting(params),
    onSuccess: async (blob) => {
      try {
        // Convert blob to base64
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          const extension = format === 'CSV' ? 'csv' : format === 'XLSX' ? 'xlsx' : 'json';
          const filename = `financial-export-${Date.now()}.${extension}`;
          const FS = FileSystem as any;
          const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${filename}`;

          await FS.writeAsStringAsync(fileUri, base64data.split(',')[1], {
            encoding: FS.EncodingType?.Base64 ?? 'base64',
          });

          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(fileUri);
          } else {
            Alert.alert('Success', `Export file saved: ${filename}`);
          }
        };
        reader.readAsDataURL(blob);
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to save export file');
      }
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to export data');
    },
  });

  const handleExport = () => {
    if (!startDate || !endDate) {
      Alert.alert('Error', 'Please select start and end dates');
      return;
    }

    if (!includePayments && !includeSettlements && !includeInvoices) {
      Alert.alert('Error', 'Please select at least one data type to export');
      return;
    }

    exportMutation.mutate({
      format,
      startDate,
      endDate,
      includePayments,
      includeSettlements,
      includeInvoices,
    });
  };

  const formats = [
    { label: 'CSV', value: 'CSV' as const, icon: 'document-outline' },
    { label: 'Excel (XLSX)', value: 'XLSX' as const, icon: 'document-outline' },
    { label: 'JSON', value: 'JSON' as const, icon: 'code-outline' },
    { label: 'QuickBooks', value: 'QUICKBOOKS' as const, icon: 'business-outline' },
    { label: 'Xero', value: 'XERO' as const, icon: 'business-outline' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Export Format</Text>
          <View style={styles.formatContainer}>
            {formats.map((fmt) => (
              <TouchableOpacity
                key={fmt.value}
                style={[styles.formatButton, format === fmt.value && styles.formatButtonActive]}
                onPress={() => setFormat(fmt.value)}
              >
                <Ionicons
                  name={fmt.icon as any}
                  size={24}
                  color={format === fmt.value ? '#fff' : colors.text.secondary}
                />
                <Text
                  style={[
                    styles.formatButtonText,
                    format === fmt.value && styles.formatButtonTextActive,
                  ]}
                >
                  {fmt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Date Range</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Start Date *</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={startDate}
              onChangeText={setStartDate}
              placeholderTextColor={colors.text.tertiary}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>End Date *</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={endDate}
              onChangeText={setEndDate}
              placeholderTextColor={colors.text.tertiary}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Types</Text>
          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => setIncludePayments(!includePayments)}
            >
              <Ionicons
                name={includePayments ? 'checkbox' : 'square-outline'}
                size={24}
                color={includePayments ? colors.primary.DEFAULT : colors.text.secondary}
              />
              <Text style={styles.checkboxLabel}>Include Payments</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => setIncludeSettlements(!includeSettlements)}
            >
              <Ionicons
                name={includeSettlements ? 'checkbox' : 'square-outline'}
                size={24}
                color={includeSettlements ? colors.primary.DEFAULT : colors.text.secondary}
              />
              <Text style={styles.checkboxLabel}>Include Settlements</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => setIncludeInvoices(!includeInvoices)}
            >
              <Ionicons
                name={includeInvoices ? 'checkbox' : 'square-outline'}
                size={24}
                color={includeInvoices ? colors.primary.DEFAULT : colors.text.secondary}
              />
              <Text style={styles.checkboxLabel}>Include Invoices</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.exportButton}
          onPress={handleExport}
          disabled={exportMutation.isPending}
        >
          {exportMutation.isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="download-outline" size={20} color="#fff" />
              <Text style={styles.exportButtonText}>Export to {format}</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color={colors.status.info} />
          <Text style={styles.infoText}>
            The exported file will contain all selected financial data for the specified date range.
            You can import this file into your accounting system.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  content: {
    padding: spacing.xl,
  },
  section: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderRadius: 16,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  formatContainer: {
    gap: spacing.sm,
  },
  formatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  formatButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  formatButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  formatButtonTextActive: {
    color: '#fff',
  },
  inputGroup: {
    marginBottom: spacing.base,
  },
  label: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  checkboxContainer: {
    gap: spacing.base,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkboxLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.base,
    borderRadius: 8,
    marginTop: spacing.base,
  },
  exportButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: '#fff',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.status.info + '20',
    borderRadius: 8,
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
});
