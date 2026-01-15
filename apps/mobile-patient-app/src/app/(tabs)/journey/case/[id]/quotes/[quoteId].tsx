/**
 * Patient App - Detailed Quote Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, SafeAreaView, Modal, ActivityIndicator, Linking, Platform } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { quotesService, QuoteRevision } from '@services/api/quotes';
import { config } from '@config/env';
import * as SecureStore from 'expo-secure-store';

import QuoteBreakdown from '@components/quotes/QuoteBreakdown';
import QuoteInclusions from '@components/quotes/QuoteInclusions';
import QuoteMilestones from '@components/quotes/QuoteMilestones';
import QuoteTerms from '@components/quotes/QuoteTerms';

export default function QuoteDetailScreen() {
  const router = useRouter();
  const { quoteId: id } = useLocalSearchParams<{ quoteId: string }>();
  const [submitting, setSubmitting] = useState(false);
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  // Fetch quote data
  const { data: quoteData, isLoading } = useQuery({
    queryKey: ['quote', id],
    queryFn: () => quotesService.getById(id!),
    enabled: !!id,
  });

  // Fetch revision history
  const { data: revisionsData } = useQuery({
    queryKey: ['quote-revisions', id],
    queryFn: () => quotesService.getRevisionHistory(id!),
    enabled: !!id && showRevisionHistory,
  });

  const handleAccept = () => {
    Alert.alert(
      "Accept Estimate",
      "Are you sure you want to proceed with this treatment plan? This will notify the hospital.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm Acceptance",
          onPress: () => {
            setSubmitting(true);
            setTimeout(() => {
              setSubmitting(false);
              Alert.alert("Success", "Quote Accepted! Your Case Manager will contact you shortly for the next steps.", [
                { text: "OK", onPress: () => router.back() }
              ]);
            }, 1000);
          }
        }
      ]
    );
  };

  const handleClarify = () => {
    Alert.alert(
      "Request Clarification",
      "Connecting you to your Case Manager...",
      [{ text: "OK" }]
    );
  };

  const handleDownloadPDF = async () => {
    if (!id) return;

    setDownloadingPDF(true);
    try {
      // Get auth token
      const token = await SecureStore.getItemAsync('auth_token');
      const pdfUrl = `${config.API_BASE_URL}/api/patient/quotes/${id}/pdf`;

      // Download PDF using FileSystem
      const fileUri = `${FileSystem.documentDirectory}quote-${id.slice(0, 8)}.pdf`;
      const downloadResult = await FileSystem.downloadAsync(pdfUrl, fileUri, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (downloadResult.status === 200) {
        // Share file
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(downloadResult.uri);
        } else {
          Alert.alert('Success', 'PDF downloaded successfully');
        }
      } else {
        throw new Error('Failed to download PDF');
      }
    } catch (error: any) {
      console.error('Error downloading PDF:', error);
      Alert.alert('Error', error.message || 'Failed to download PDF. Please try again.');
    } finally {
      setDownloadingPDF(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const quote = quoteData?.quote;

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading quote...</Text>
      </View>
    );
  }

  if (!quote) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Ionicons name="document-text-outline" size={64} color="#ccc" />
        <Text style={styles.errorText}>Quote not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Parse inclusions/exclusions
  const inclusions = quote.inclusions || [];
  const exclusions = quote.exclusions || [];
  const costBreakdown = quote.notes ? JSON.parse(quote.notes) : null;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Estimate Details',
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => setShowRevisionHistory(true)}
                style={styles.headerButton}
              >
                <Ionicons name="time-outline" size={24} color="#007AFF" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDownloadPDF}
                style={styles.headerButton}
                disabled={downloadingPDF}
              >
                {downloadingPDF ? (
                  <ActivityIndicator size="small" color="#007AFF" />
                ) : (
                  <Ionicons name="download-outline" size={24} color="#007AFF" />
                )}
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Header Info */}
        <View style={styles.header}>
          <Text style={styles.hospitalName}>{quote.hospital?.name || 'Hospital'}</Text>
          <Text style={styles.procedureName}>{quote.procedureName}</Text>
          <View style={styles.metaInfo}>
            <Text style={styles.metaText}>Created: {formatDate(quote.createdAt)}</Text>
            <View style={[styles.statusBadge, quote.status === 'ACCEPTED' && styles.statusAccepted, quote.status === 'REJECTED' && styles.statusRejected]}>
              <Text style={styles.statusText}>{quote.status}</Text>
            </View>
          </View>
        </View>

        {/* Cost Summary */}
        <View style={styles.costCard}>
          <Text style={styles.costLabel}>Estimated Cost</Text>
          <Text style={styles.costValue}>
            {quote.costMin === quote.costMax
              ? formatCurrency(quote.costMin, quote.currency)
              : `${formatCurrency(quote.costMin, quote.currency)} - ${formatCurrency(quote.costMax, quote.currency)}`}
          </Text>
        </View>

        {/* Stay Information */}
        {(quote.hospitalStayDays || quote.totalStayDays || quote.roomType) && (
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Stay Information</Text>
            {quote.hospitalStayDays && (
              <Text style={styles.infoText}>Hospital Stay: {quote.hospitalStayDays} days</Text>
            )}
            {quote.totalStayDays && (
              <Text style={styles.infoText}>Total Stay: {quote.totalStayDays} days</Text>
            )}
            {quote.roomType && (
              <Text style={styles.infoText}>Room Type: {quote.roomType}</Text>
            )}
          </View>
        )}

        {/* Inclusions & Exclusions */}
        <QuoteInclusions
          inclusions={inclusions}
          exclusions={exclusions}
        />

        {/* Notes */}
        {quote.notes && (
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Additional Notes</Text>
            <Text style={styles.notesText}>{quote.notes}</Text>
          </View>
        )}

      </ScrollView>

      {/* Action Footer */}
      <SafeAreaView style={styles.footer}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleClarify}>
          <Ionicons name="chatbubble-ellipses-outline" size={20} color="#007AFF" />
          <Text style={styles.secondaryButtonText}>Clarify</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleAccept}
          disabled={submitting}
        >
          <Text style={styles.primaryButtonText}>
            {submitting ? "Processing..." : "Accept Estimate"}
          </Text>
          {!submitting && <Ionicons name="arrow-forward" size={20} color="#fff" />}
        </TouchableOpacity>
      </SafeAreaView>

      {/* Revision History Modal */}
      <Modal
        visible={showRevisionHistory}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRevisionHistory(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Revision History</Text>
            <TouchableOpacity onPress={() => setShowRevisionHistory(false)}>
              <Ionicons name="close" size={28} color="#000" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            {revisionsData?.revisions && revisionsData.revisions.length > 0 ? (
              revisionsData.revisions.map((revision: QuoteRevision, index: number) => (
                <View key={revision.id} style={styles.revisionCard}>
                  <View style={styles.revisionHeader}>
                    <View style={styles.versionBadge}>
                      <Text style={styles.versionText}>v{revision.versionNumber}</Text>
                    </View>
                    <Text style={styles.revisionDate}>{formatDate(revision.createdAt)}</Text>
                  </View>
                  {revision.changeReason && (
                    <Text style={styles.revisionReason}>{revision.changeReason}</Text>
                  )}
                  {revision.changes && Object.keys(revision.changes).length > 0 && (
                    <View style={styles.changesContainer}>
                      <Text style={styles.changesTitle}>Changes:</Text>
                      {Object.entries(revision.changes).map(([field, change]: [string, any]) => (
                        <View key={field} style={styles.changeItem}>
                          <Text style={styles.changeField}>{field}:</Text>
                          <Text style={styles.changeValue}>
                            {typeof change.oldValue === 'object'
                              ? JSON.stringify(change.oldValue)
                              : String(change.oldValue)} → {typeof change.newValue === 'object'
                                ? JSON.stringify(change.newValue)
                                : String(change.newValue)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <View style={styles.revisionSnapshot}>
                    <Text style={styles.snapshotTitle}>Snapshot:</Text>
                    <Text style={styles.snapshotText}>
                      {formatCurrency(revision.snapshot.costMin, revision.snapshot.currency)} - {formatCurrency(revision.snapshot.costMax, revision.snapshot.currency)}
                    </Text>
                    <Text style={styles.snapshotText}>{revision.snapshot.procedureName}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="document-text-outline" size={64} color="#ccc" />
                <Text style={styles.emptyStateText}>No revision history available</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 24,
  },
  hospitalName: {
    fontSize: 14,
    color: '#666',
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 4,
  },
  procedureName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  doctorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  doctorName: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    padding: 16,
    flexDirection: 'row',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  primaryButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  backButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
    marginRight: 8,
  },
  headerButton: {
    padding: 4,
  },
  metaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  statusAccepted: {
    backgroundColor: '#d4edda',
  },
  statusRejected: {
    backgroundColor: '#f8d7da',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
    textTransform: 'uppercase',
  },
  costCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  costLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  costValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#007AFF',
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  notesText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  revisionCard: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  revisionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  versionBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  versionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  revisionDate: {
    fontSize: 12,
    color: '#666',
  },
  revisionReason: {
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  changesContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  changesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  changeItem: {
    marginBottom: 8,
  },
  changeField: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'capitalize',
  },
  changeValue: {
    fontSize: 12,
    color: '#333',
    marginTop: 2,
  },
  revisionSnapshot: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  snapshotTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  snapshotText: {
    fontSize: 12,
    color: '#333',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});
