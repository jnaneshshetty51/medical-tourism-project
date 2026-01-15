/**
 * Hospital App - Create Document Request Screen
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
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsRequestsService } from '../../../services/api/documents-requests';
import { casesService } from '../../../services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../theme';

const DOCUMENT_TYPES = [
  'PASSPORT',
  'VISA',
  'MEDICAL_REPORT',
  'LAB_REPORT',
  'PRESCRIPTION',
  'INSURANCE',
  'TREATMENT_PLAN',
  'XRAY',
  'CT_SCAN',
  'MRI',
  'CONSENT_FORM',
  'DISCHARGE_SUMMARY',
  'ID_PROOF',
  'OTHER',
];

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low', color: colors.gray[400] },
  { value: 'NORMAL', label: 'Normal', color: colors.primary.DEFAULT },
  { value: 'MEDIUM', label: 'Medium', color: colors.status.warning },
  { value: 'HIGH', label: 'High', color: colors.status.error },
  { value: 'URGENT', label: 'Urgent', color: colors.status.error },
];

export default function CreateDocumentRequestScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [documentType, setDocumentType] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [priority, setPriority] = useState<string>('NORMAL');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [autoReminderEnabled, setAutoReminderEnabled] = useState<boolean>(true);
  const [reminderFrequency, setReminderFrequency] = useState<string>('3');
  const [showCaseModal, setShowCaseModal] = useState(false);

  const { data: casesData, isLoading: casesLoading } = useQuery({
    queryKey: ['hospital-cases'],
    queryFn: () => casesService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => documentsRequestsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-documents-requests'] });
      Alert.alert('Success', 'Document request created successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to create document request');
    },
  });

  const handleSubmit = () => {
    if (!selectedCaseId) {
      Alert.alert('Error', 'Please select a case');
      return;
    }
    if (!documentType) {
      Alert.alert('Error', 'Please select a document type');
      return;
    }

    createMutation.mutate({
      caseId: selectedCaseId,
      documentType,
      description: description || undefined,
      priority,
      expiryDate: expiryDate || undefined,
      autoReminderEnabled,
      reminderFrequency: parseInt(reminderFrequency, 10),
    });
  };

  const selectedCase = casesData?.cases.find((c) => c.id === selectedCaseId);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Document Request</Text>
        <Text style={styles.description}>
          Request a document from a patient for a specific case
        </Text>

        <View style={styles.form}>
          {/* Case Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>Case *</Text>
            <TouchableOpacity
              style={styles.selectButton}
              onPress={() => setShowCaseModal(true)}
            >
              {selectedCase ? (
                <View style={styles.selectedCase}>
                  <Text style={styles.selectedCaseText}>
                    {selectedCase.caseReference} - {selectedCase.patient.name}
                  </Text>
                  <Text style={styles.selectedCaseSubtext}>
                    {selectedCase.treatmentType}
                  </Text>
                </View>
              ) : (
                <Text style={styles.selectButtonText}>Select Case</Text>
              )}
              <Ionicons name="chevron-down" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          {/* Document Type */}
          <View style={styles.section}>
            <Text style={styles.label}>Document Type *</Text>
            <View style={styles.optionsContainer}>
              {DOCUMENT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.optionButton,
                    documentType === type && styles.optionButtonActive,
                  ]}
                  onPress={() => setDocumentType(type)}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      documentType === type && styles.optionButtonTextActive,
                    ]}
                  >
                    {type.replace(/_/g, ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Additional details about the document request..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          {/* Priority */}
          <View style={styles.section}>
            <Text style={styles.label}>Priority</Text>
            <View style={styles.priorityContainer}>
              {PRIORITY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.priorityButton,
                    priority === option.value && [
                      styles.priorityButtonActive,
                      { borderColor: option.color },
                    ],
                  ]}
                  onPress={() => setPriority(option.value)}
                >
                  <Text
                    style={[
                      styles.priorityButtonText,
                      priority === option.value && { color: option.color },
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Expiry Date */}
          <View style={styles.section}>
            <Text style={styles.label}>Expiry Date (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={expiryDate}
              onChangeText={setExpiryDate}
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          {/* Reminder Settings */}
          <View style={styles.section}>
            <View style={styles.switchRow}>
              <View style={styles.switchInfo}>
                <Text style={styles.label}>Auto Reminders</Text>
                <Text style={styles.switchDescription}>
                  Automatically send reminders to the patient
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.switch,
                  autoReminderEnabled && styles.switchActive,
                ]}
                onPress={() => setAutoReminderEnabled(!autoReminderEnabled)}
              >
                <View
                  style={[
                    styles.switchThumb,
                    autoReminderEnabled && styles.switchThumbActive,
                  ]}
                />
              </TouchableOpacity>
            </View>
            {autoReminderEnabled && (
              <View style={styles.reminderFrequency}>
                <Text style={styles.label}>Reminder Frequency (days)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="3"
                  value={reminderFrequency}
                  onChangeText={setReminderFrequency}
                  keyboardType="numeric"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={24} color="#fff" />
                <Text style={styles.submitButtonText}>Create Request</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Case Selection Modal */}
      <Modal
        visible={showCaseModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCaseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Case</Text>
              <TouchableOpacity onPress={() => setShowCaseModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            {casesLoading ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
              </View>
            ) : (
              <ScrollView style={styles.modalBody}>
                {casesData?.cases.map((caseItem) => (
                  <TouchableOpacity
                    key={caseItem.id}
                    style={[
                      styles.caseOption,
                      selectedCaseId === caseItem.id && styles.caseOptionActive,
                    ]}
                    onPress={() => {
                      setSelectedCaseId(caseItem.id);
                      setShowCaseModal(false);
                    }}
                  >
                    <View style={styles.caseOptionContent}>
                      <Text style={styles.caseOptionTitle}>
                        {caseItem.caseReference}
                      </Text>
                      <Text style={styles.caseOptionSubtitle}>
                        {caseItem.patient.name} - {caseItem.treatmentType}
                      </Text>
                    </View>
                    {selectedCaseId === caseItem.id && (
                      <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
  },
  form: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderRadius: 16,
    ...shadows.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.base,
  },
  selectButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
  },
  selectedCase: {
    flex: 1,
  },
  selectedCaseText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  selectedCaseSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  optionButtonActive: {
    backgroundColor: colors.primary.subtle,
    borderColor: colors.primary.DEFAULT,
  },
  optionButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  optionButtonTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  textArea: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  priorityContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  priorityButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  priorityButtonActive: {
    backgroundColor: colors.background.primary,
  },
  priorityButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchInfo: {
    flex: 1,
  },
  switchDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    justifyContent: 'center',
    padding: 2,
  },
  switchActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  switchThumbActive: {
    alignSelf: 'flex-end',
  },
  reminderFrequency: {
    marginTop: spacing.base,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.xl,
    borderRadius: 16,
    marginTop: spacing.base,
  },
  submitButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
  },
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
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalLoading: {
    padding: spacing['3xl'],
    alignItems: 'center',
  },
  modalBody: {
    padding: spacing.base,
  },
  caseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  caseOptionActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  caseOptionContent: {
    flex: 1,
  },
  caseOptionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  caseOptionSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
});
