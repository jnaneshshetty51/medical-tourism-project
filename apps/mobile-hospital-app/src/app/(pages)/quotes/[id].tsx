/**
 * Hospital App - Quote Details Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quotesService } from '@/services/api/quotes';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '@/theme';
import { PremiumCard } from '@/components/PremiumCard';
import { PremiumButton } from '@/components/PremiumButton';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function QuoteDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['hospital-quote', id],
    queryFn: () => quotesService.getById(id!),
  });

  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: ['quote-history', id],
    queryFn: () => quotesService.getRevisionHistory(id!),
    enabled: !!id && !!data,
  });

  const sendMutation = useMutation({
    mutationFn: () => quotesService.sendToPatient(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-quote', id] });
      Alert.alert('Success', 'Quote sent to patient successfully');
      setShowQuickActions(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to send quote');
    },
  });

  const exportPDFMutation = useMutation({
    mutationFn: async () => {
      const base64Data = await quotesService.exportPDF(id!);
      return base64Data;
    },
    onSuccess: async (base64Data) => {
      const FS = FileSystem as any;
      try {
        const fileName = `quote_${quote?.case?.caseReference || id}_${new Date().toISOString().split('T')[0]}.pdf`;
        const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${fileName}`;

        // Write base64 data to file
        await FS.writeAsStringAsync(fileUri, base64Data, {
          encoding: FS.EncodingType?.Base64 ?? 'base64',
        });

        // Share the file
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Export Quote PDF',
          });
          Alert.alert('Success', 'Quote PDF exported successfully');
        } else {
          Alert.alert('Success', `PDF saved to: ${fileUri}`);
        }
      } catch (error: any) {
        console.error('PDF export error:', error);
        // Fallback: Generate a simple text file with quote details
        try {
          const quoteText = `
QUOTE ESTIMATE
================

Case Reference: ${quote?.case?.caseReference || 'N/A'}
Procedure: ${quote?.procedureName || 'N/A'}
Patient: ${quote?.case?.patient?.name || 'N/A'}

Cost Estimate:
${quote?.currency || 'USD'} ${quote?.costMin?.toLocaleString() || '0'} - ${quote?.currency || 'USD'} ${quote?.costMax?.toLocaleString() || '0'}

Status: ${quote?.status || 'N/A'}
Created: ${quote?.createdAt ? new Date(quote.createdAt).toLocaleString() : 'N/A'}

${quote?.costBreakdown ? `
Cost Breakdown:
- Procedure: ${quote.currency} ${quote.costBreakdown.procedure?.toLocaleString() || '0'}
- Hospital Stay: ${quote.currency} ${quote.costBreakdown.hospitalStay?.toLocaleString() || '0'}
- Medications: ${quote.currency} ${quote.costBreakdown.medications?.toLocaleString() || '0'}
- Consultations: ${quote.currency} ${quote.costBreakdown.consultations?.toLocaleString() || '0'}
- Diagnostics: ${quote.currency} ${quote.costBreakdown.diagnostics?.toLocaleString() || '0'}
- Doctor Fee: ${quote.currency} ${quote.costBreakdown.doctorFee?.toLocaleString() || '0'}
- ICU Cost: ${quote.currency} ${quote.costBreakdown.icuCost?.toLocaleString() || '0'}
- Other: ${quote.currency} ${quote.costBreakdown.other?.toLocaleString() || '0'}
` : ''}
          `.trim();

          const fileName = `quote_${quote?.case?.caseReference || id}_${new Date().toISOString().split('T')[0]}.txt`;
          const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${fileName}`;

          await FS.writeAsStringAsync(fileUri, quoteText, {
            encoding: FS.EncodingType?.UTF8 ?? 'utf8',
          });

          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(fileUri);
            Alert.alert('Success', 'Quote exported as text file (PDF generation requires backend)');
          } else {
            Alert.alert('Success', `Quote saved to: ${fileUri}`);
          }
        } catch (fallbackError: any) {
          Alert.alert('Error', fallbackError.message || 'Failed to export quote');
        }
      }
    },
    onError: (error: any) => {
      console.error('PDF export error:', error);
      const FS2 = FileSystem as any;
      // Try fallback text export
      try {
        const quoteText = `
QUOTE ESTIMATE
================

Case Reference: ${quote?.case?.caseReference || 'N/A'}
Procedure: ${quote?.procedureName || 'N/A'}
Patient: ${quote?.case?.patient?.name || 'N/A'}

Cost Estimate:
${quote?.currency || 'USD'} ${quote?.costMin?.toLocaleString() || '0'} - ${quote?.currency || 'USD'} ${quote?.costMax?.toLocaleString() || '0'}

Status: ${quote?.status || 'N/A'}
Created: ${quote?.createdAt ? new Date(quote.createdAt).toLocaleString() : 'N/A'}
        `.trim();

        const fileName = `quote_${quote?.case?.caseReference || id}_${new Date().toISOString().split('T')[0]}.txt`;
        const fileUri = `${FS2.documentDirectory ?? FS2.cacheDirectory ?? ''}${fileName}`;

        FS2.writeAsStringAsync(fileUri, quoteText, {
          encoding: FS2.EncodingType?.UTF8 ?? 'utf8',
        }).then(async () => {
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(fileUri);
            Alert.alert('Info', 'Quote exported as text file (PDF requires backend API)');
          }
        });
      } catch {
        Alert.alert('Error', error.message || 'Failed to export PDF. Please try again.');
      }
    },
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading quote</Text>
      </View>
    );
  }

  const quote = data.quote || data;
  const canEdit = quote.status === 'PENDING' || quote.status === 'SUBMITTED' || quote.status === 'DRAFT';
  const canSend = quote.status === 'PENDING' || quote.status === 'DRAFT' || quote.status === 'REVISION_REQUESTED';

  const handleEdit = () => {
    router.push(`/(tabs)/cases/${quote.caseId}/create-quote?quoteId=${id}`);
  };

  const handleSendToPatient = () => {
    Alert.alert(
      'Send Quote to Patient',
      'Are you sure you want to send this quote to the patient?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: () => sendMutation.mutate(),
        },
      ]
    );
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.title} numberOfLines={1}>{quote.procedureName || 'Quote Details'}</Text>
            <TouchableOpacity
              style={styles.quickActionsButton}
              onPress={() => setShowQuickActions(true)}
            >
              <Ionicons name="ellipsis-vertical" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(quote.status) + '15' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(quote.status) }]}>{quote.status}</Text>
            </View>
            {quote.status === 'ACCEPTED' && (
              <View style={styles.acceptedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={colors.status.success} />
                <Text style={styles.acceptedText}>Accepted</Text>
              </View>
            )}
            {quote.status === 'REJECTED' && (
              <View style={styles.rejectedBadge}>
                <Ionicons name="close-circle" size={16} color={colors.status.error} />
                <Text style={styles.rejectedText}>Rejected</Text>
              </View>
            )}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <PremiumCard style={styles.mainInfoCard}>
            <Text style={styles.sectionTitle}>Estimate Overview</Text>
            <View style={styles.amountHero}>
              <Text style={styles.amountHeroCurrency}>{quote.currency}</Text>
              <Text style={styles.amountHeroValue}>
                {quote.costMin.toLocaleString()} - {quote.costMax.toLocaleString()}
              </Text>
            </View>

            <View style={styles.infoGrid}>
              {quote.case && (
                <View style={styles.infoGridItem}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="folder-outline" size={20} color={colors.primary.DEFAULT} />
                  </View>
                  <View>
                    <Text style={styles.infoLabel}>Case Type</Text>
                    <Text style={styles.infoValue}>{quote.case.treatmentType}</Text>
                  </View>
                </View>
              )}
              {quote.hospitalStayDays && (
                <View style={styles.infoGridItem}>
                  <View style={styles.infoIconContainer}>
                    <Ionicons name="bed-outline" size={20} color={colors.primary.DEFAULT} />
                  </View>
                  <View>
                    <Text style={styles.infoLabel}>Hospital Stay</Text>
                    <Text style={styles.infoValue}>{quote.hospitalStayDays} Days</Text>
                  </View>
                </View>
              )}
              <View style={styles.infoGridItem}>
                <View style={styles.infoIconContainer}>
                  <Ionicons name="calendar-outline" size={20} color={colors.primary.DEFAULT} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Created On</Text>
                  <Text style={styles.infoValue}>{new Date(quote.createdAt).toLocaleDateString()}</Text>
                </View>
              </View>
            </View>
          </PremiumCard>

          {quote.inclusions && (
            <PremiumCard style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Inclusions</Text>
              {(() => {
                try {
                  const inclusions = typeof quote.inclusions === 'string'
                    ? JSON.parse(quote.inclusions)
                    : quote.inclusions;
                  return Array.isArray(inclusions) ? inclusions : [];
                } catch {
                  return [];
                }
              })().map((inclusion: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.status.success} />
                  <Text style={styles.listText}>{inclusion}</Text>
                </View>
              ))}
            </PremiumCard>
          )}

          {/* Acceptance/Rejection Details */}
          {(quote.status === 'ACCEPTED' || quote.status === 'REJECTED') && (
            <PremiumCard style={[styles.sectionCard, quote.status === 'ACCEPTED' ? styles.acceptedCard : styles.rejectedCard]}>
              <Text style={styles.sectionTitle}>
                {quote.status === 'ACCEPTED' ? 'Acceptance Details' : 'Rejection Details'}
              </Text>
              <View style={styles.infoRow}>
                <Ionicons
                  name={quote.status === 'ACCEPTED' ? "checkmark-circle" : "close-circle"}
                  size={22}
                  color={quote.status === 'ACCEPTED' ? colors.status.success : colors.status.error}
                />
                <Text style={styles.infoValue}>
                  {quote.status === 'ACCEPTED' ? 'Patient has accepted this estimate.' : 'Patient has rejected this estimate.'}
                </Text>
              </View>

              {(quote.acceptedAt || quote.rejectedAt) && (
                <View style={styles.infoRow}>
                  <Ionicons name="time-outline" size={20} color={colors.text.tertiary} />
                  <Text style={styles.infoLabel}>Date:</Text>
                  <Text style={styles.infoValue}>
                    {new Date(quote.acceptedAt || quote.rejectedAt).toLocaleString()}
                  </Text>
                </View>
              )}

              {quote.rejectionReason && (
                <View style={styles.reasonBox}>
                  <Text style={styles.reasonLabel}>Reason for Rejection:</Text>
                  <Text style={styles.reasonText}>{quote.rejectionReason}</Text>
                </View>
              )}
            </PremiumCard>
          )}

          {/* Revision History Section */}
          <PremiumCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Revision History</Text>
              <TouchableOpacity onPress={() => setShowHistoryModal(true)}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            {historyLoading ? (
              <View style={styles.emptyHistory}>
                <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
                <Text style={styles.emptyHistoryText}>Loading history...</Text>
              </View>
            ) : historyData?.history && historyData.history.length > 0 ? (
              historyData.history.slice(0, 3).map((item: any, index: number) => (
                <View key={item.id || index} style={styles.historyItem}>
                  <View style={styles.historyTimeline}>
                    <View style={styles.historyDot} />
                    {index < Math.min(2, historyData.history.length - 1) && <View style={styles.historyLine} />}
                  </View>
                  <View style={styles.historyContent}>
                    <Text style={styles.historyAction}>{item.action?.replace(/_/g, ' ') || 'Unknown Action'}</Text>
                    <Text style={styles.historyDetails} numberOfLines={2}>{item.details || 'No details available'}</Text>
                    {item.changes && (
                      <View style={styles.changesContainer}>
                        {item.changes.costMin !== undefined && (
                          <Text style={styles.changeText}>
                            Cost changed to {quote?.currency || 'USD'} {item.changes.costMin?.toLocaleString() || '0'} - {item.changes.costMax?.toLocaleString() || '0'}
                          </Text>
                        )}
                        {item.changes.status && (
                          <Text style={styles.changeText}>Status: {item.changes.status}</Text>
                        )}
                      </View>
                    )}
                    <View style={styles.historyMeta}>
                      <Text style={styles.historyDate}>
                        {new Date(item.createdAt).toLocaleString()}
                      </Text>
                      {item.performedBy && (
                        <Text style={styles.historyAuthor}> • {item.performedBy}</Text>
                      )}
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyHistory}>
                <Ionicons name="time-outline" size={32} color={colors.text.tertiary} />
                <Text style={styles.emptyHistoryText}>No revision history available</Text>
              </View>
            )}
          </PremiumCard>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.footerActions}>
          <View style={styles.actionRow}>
            {canEdit && (
              <PremiumButton
                title="Edit Estimate"
                onPress={handleEdit}
                variant="outline"
                style={styles.flexButton}
              />
            )}
            {canSend && (
              <PremiumButton
                title="Send to Patient"
                onPress={handleSendToPatient}
                variant="primary"
                style={styles.flexButton}
                loading={sendMutation.isPending}
              />
            )}
          </View>
          {!canSend && (
            <PremiumButton
              title="Export Estimate PDF"
              onPress={() => exportPDFMutation.mutate()}
              variant="outline"
              fullWidth
              loading={exportPDFMutation.isPending}
            />
          )}
        </View>
      </View>

      {/* Quick Actions Modal */}
      <Modal
        visible={showQuickActions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowQuickActions(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowQuickActions(false)}
        >
          <View style={styles.quickActionsMenu}>
            {canEdit && (
              <TouchableOpacity
                style={styles.quickActionItem}
                onPress={() => {
                  setShowQuickActions(false);
                  handleEdit();
                }}
              >
                <Ionicons name="create-outline" size={24} color={colors.primary.DEFAULT} />
                <Text style={styles.quickActionText}>Edit Estimate</Text>
              </TouchableOpacity>
            )}
            {canSend && (
              <TouchableOpacity
                style={styles.quickActionItem}
                onPress={() => {
                  setShowQuickActions(false);
                  handleSendToPatient();
                }}
              >
                <Ionicons name="send-outline" size={24} color={colors.status.success} />
                <Text style={styles.quickActionText}>Send to Patient</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                setShowHistoryModal(true);
              }}
            >
              <Ionicons name="time-outline" size={24} color={colors.status.warning} />
              <Text style={styles.quickActionText}>View History</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                exportPDFMutation.mutate();
              }}
            >
              <Ionicons name="document-text-outline" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.quickActionText}>Export PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                router.push(`/(tabs)/cases/${quote.caseId}`);
              }}
            >
              <Ionicons name="folder-open-outline" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.quickActionText}>View Original Case</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Revision History Modal */}
      <Modal
        visible={showHistoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Revision History</Text>
              <TouchableOpacity onPress={() => setShowHistoryModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              {historyLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
                  <Text style={styles.emptyText}>Loading revision history...</Text>
                </View>
              ) : historyData?.history && historyData.history.length > 0 ? (
                historyData.history.map((item: any, index: number) => {
                  const versionNumber = historyData.history.length - index;
                  const isCurrentVersion = index === 0;
                  
                  return (
                    <View key={item.id || index} style={styles.historyItemFull}>
                      <View style={styles.historyIconFull}>
                        <Ionicons
                          name={
                            item.action === 'QUOTE_REVISED' ? 'create-outline' :
                            item.action === 'QUOTE_CREATED' ? 'add-circle-outline' :
                            item.action === 'QUOTE_SUBMITTED' ? 'send-outline' :
                            item.action === 'QUOTE_ACCEPTED' ? 'checkmark-circle-outline' :
                            item.action === 'QUOTE_REJECTED' ? 'close-circle-outline' :
                            'time-outline'
                          }
                          size={20}
                          color={colors.primary.DEFAULT}
                        />
                      </View>
                      <View style={styles.historyContentFull}>
                        <View style={styles.historyHeaderRow}>
                          <Text style={styles.historyActionFull}>
                            {item.action?.replace(/_/g, ' ') || 'Unknown Action'}
                          </Text>
                          <View style={styles.versionBadge}>
                            <Text style={styles.versionText}>v{versionNumber}</Text>
                            {isCurrentVersion && (
                              <View style={styles.currentBadge}>
                                <Text style={styles.currentText}>Current</Text>
                              </View>
                            )}
                          </View>
                        </View>
                        <Text style={styles.historyDetailsFull}>{item.details || 'No details available'}</Text>
                        {item.changes && Object.keys(item.changes).length > 0 && (
                          <View style={styles.changesContainerFull}>
                            <Text style={styles.changesTitle}>Changes:</Text>
                            {item.changes.costMin !== undefined && (
                              <View style={styles.changeItem}>
                                <Ionicons name="cash-outline" size={16} color={colors.text.secondary} />
                                <Text style={styles.changeTextFull}>
                                  Cost: {quote?.currency || 'USD'} {item.changes.costMin?.toLocaleString() || '0'} - {item.changes.costMax?.toLocaleString() || '0'}
                                </Text>
                              </View>
                            )}
                            {item.changes.status && (
                              <View style={styles.changeItem}>
                                <Ionicons name="flag-outline" size={16} color={colors.text.secondary} />
                                <Text style={styles.changeTextFull}>Status: {item.changes.status}</Text>
                              </View>
                            )}
                            {item.changes.procedureName && (
                              <View style={styles.changeItem}>
                                <Ionicons name="medical-outline" size={16} color={colors.text.secondary} />
                                <Text style={styles.changeTextFull}>Procedure: {item.changes.procedureName}</Text>
                              </View>
                            )}
                            {item.changes.currency && (
                              <View style={styles.changeItem}>
                                <Ionicons name="globe-outline" size={16} color={colors.text.secondary} />
                                <Text style={styles.changeTextFull}>Currency: {item.changes.currency}</Text>
                              </View>
                            )}
                          </View>
                        )}
                        <View style={styles.historyMetaFull}>
                          <Text style={styles.historyDateFull}>
                            {new Date(item.createdAt).toLocaleString()}
                          </Text>
                          {item.performedBy && (
                            <Text style={styles.historyAuthor}>
                              • By {item.performedBy}
                            </Text>
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="time-outline" size={48} color={colors.text.tertiary} />
                  <Text style={styles.emptyText}>No revision history available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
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
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  quickActionsButton: {
    padding: 8,
    marginRight: -8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  acceptedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: colors.status.success + '15',
    borderRadius: 8,
  },
  acceptedText: {
    color: colors.status.success,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  rejectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: colors.status.error + '15',
    borderRadius: 8,
  },
  rejectedText: {
    color: colors.status.error,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing.xl * 2,
  },
  mainInfoCard: {
    marginBottom: spacing.base,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  amountHero: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginVertical: spacing.md,
  },
  amountHeroCurrency: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  amountHeroValue: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  infoGrid: {
    gap: spacing.md,
    marginTop: spacing.base,
  },
  infoGridItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primary.DEFAULT + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  sectionCard: {
    marginBottom: spacing.base,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  listText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    flex: 1,
  },
  acceptedCard: {
    borderColor: colors.status.success + '30',
    borderWidth: 1,
  },
  rejectedCard: {
    borderColor: colors.status.error + '30',
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  reasonBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.status.error,
  },
  reasonLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  reasonText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  viewAllText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.bold,
  },
  historyItem: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  historyTimeline: {
    alignItems: 'center',
    marginRight: spacing.md,
  },
  historyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary.DEFAULT,
    zIndex: 1,
  },
  historyLine: {
    width: 2,
    height: '100%',
    backgroundColor: colors.border.light,
    position: 'absolute',
    top: 12,
  },
  historyContent: {
    flex: 1,
    paddingBottom: spacing.sm,
  },
  historyAction: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    textTransform: 'capitalize',
  },
  historyDetails: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  historyDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  emptyHistory: {
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  emptyHistoryText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  footerActions: {
    padding: spacing.lg,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    gap: spacing.md,
    ...shadows.lg,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexButton: {
    flex: 1,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    textAlign: 'center',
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
  modalScroll: {
    padding: spacing.lg,
  },
  quickActionsMenu: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
    ...shadows.xl,
  },
  quickActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.sm,
    backgroundColor: colors.background.secondary,
  },
  quickActionText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    marginLeft: spacing.base,
    fontWeight: typography.fontWeight.medium,
  },
  historyItemFull: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  historyIconFull: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary.DEFAULT + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  historyContentFull: {
    flex: 1,
  },
  historyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  historyActionFull: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  versionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  versionText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.secondary,
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  currentBadge: {
    backgroundColor: colors.status.success,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  currentText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
  },
  historyDetailsFull: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 4,
  },
  historyDateFull: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  historyAuthor: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  changesContainer: {
    marginTop: spacing.xs,
    padding: spacing.xs,
    backgroundColor: colors.background.secondary,
    borderRadius: 6,
  },
  changeText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  changesContainerFull: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    gap: spacing.xs,
  },
  changesTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  changeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  changeTextFull: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  historyMetaFull: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
});
