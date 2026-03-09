/**
 * Hospital App - Medical Profile Screen
 */

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientProfileService, AddConditionData, AddSurgeryData, AddAllergyData, AddMedicationData } from '../../../../../services/api/patient-profile';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../../../theme';
import { PremiumCard } from '../../../../../components/PremiumCard';
import { PremiumButton } from '../../../../../components/PremiumButton';
import { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

const REPORT_CATEGORIES = [
  { value: 'LAB_REPORT', label: 'Lab Report' },
  { value: 'RADIOLOGY', label: 'Radiology' },
  { value: 'PATHOLOGY', label: 'Pathology' },
  { value: 'DIAGNOSTIC', label: 'Diagnostic' },
  { value: 'PRESCRIPTION', label: 'Prescription' },
  { value: 'OTHER', label: 'Other' },
];

export default function MedicalProfileScreen() {
  const { id, patientId } = useLocalSearchParams<{ id: string; patientId?: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  // Modal states
  const [showConditionModal, setShowConditionModal] = useState(false);
  const [showSurgeryModal, setShowSurgeryModal] = useState(false);
  const [showAllergyModal, setShowAllergyModal] = useState(false);
  const [showMedicationModal, setShowMedicationModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Edit states
  const [editingCondition, setEditingCondition] = useState<any>(null);
  const [editingSurgery, setEditingSurgery] = useState<any>(null);
  const [editingAllergy, setEditingAllergy] = useState<any>(null);
  const [editingMedication, setEditingMedication] = useState<any>(null);

  // Form states
  const [conditionData, setConditionData] = useState<AddConditionData>({
    condition: '',
    diagnosisDate: '',
    status: 'ACTIVE',
    notes: '',
  });
  const [surgeryData, setSurgeryData] = useState<AddSurgeryData>({
    surgery: '',
    date: '',
    hospital: '',
    surgeon: '',
    notes: '',
  });
  const [allergyData, setAllergyData] = useState<AddAllergyData>({
    allergen: '',
    severity: 'MILD',
    reaction: '',
    notes: '',
  });
  const [medicationData, setMedicationData] = useState<AddMedicationData>({
    medication: '',
    dosage: '',
    frequency: '',
    startDate: '',
    prescriber: '',
    notes: '',
  });
  const [uploadCategory, setUploadCategory] = useState('OTHER');

  const { data, isLoading } = useQuery({
    queryKey: ['patient-medical-profile', id, patientId],
    queryFn: () => {
      if (patientId) {
        return patientProfileService.getMedicalProfile(patientId);
      }
      return patientProfileService.getMedicalProfileByCaseId(id!);
    },
  });

  const medicalProfile = data?.medicalProfile;

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
    setRefreshing(false);
  };

  // Mutations
  const addConditionMutation = useMutation({
    mutationFn: (data: AddConditionData) => {
      const patientIdToUse = patientId || medicalProfile?.patientId;
      if (!patientIdToUse) throw new Error('Patient ID is required');
      return patientProfileService.addCondition(patientIdToUse, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
      setShowConditionModal(false);
      resetConditionForm();
      Alert.alert('Success', 'Condition added successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to add condition');
    },
  });

  const updateConditionMutation = useMutation({
    mutationFn: ({ conditionId, data }: { conditionId: string; data: Partial<AddConditionData> }) => {
      const patientIdToUse = patientId || medicalProfile?.patientId;
      if (!patientIdToUse) throw new Error('Patient ID is required');
      return patientProfileService.updateCondition(patientIdToUse, conditionId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
      setShowConditionModal(false);
      setEditingCondition(null);
      resetConditionForm();
      Alert.alert('Success', 'Condition updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update condition');
    },
  });

  const deleteConditionMutation = useMutation({
    mutationFn: (conditionId: string) => {
      const patientIdToUse = patientId || medicalProfile?.patientId;
      if (!patientIdToUse) throw new Error('Patient ID is required');
      return patientProfileService.deleteCondition(patientIdToUse, conditionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
      Alert.alert('Success', 'Condition deleted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to delete condition');
    },
  });

  // Similar mutations for surgeries, allergies, medications
  const addSurgeryMutation = useMutation({
    mutationFn: (data: AddSurgeryData) => {
      const patientIdToUse = patientId || medicalProfile?.patientId;
      if (!patientIdToUse) throw new Error('Patient ID is required');
      return patientProfileService.addSurgery(patientIdToUse, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
      setShowSurgeryModal(false);
      resetSurgeryForm();
      Alert.alert('Success', 'Surgery added successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to add surgery');
    },
  });

  const addAllergyMutation = useMutation({
    mutationFn: (data: AddAllergyData) => {
      const patientIdToUse = patientId || medicalProfile?.patientId;
      if (!patientIdToUse) throw new Error('Patient ID is required');
      return patientProfileService.addAllergy(patientIdToUse, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
      setShowAllergyModal(false);
      resetAllergyForm();
      Alert.alert('Success', 'Allergy added successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to add allergy');
    },
  });

  const addMedicationMutation = useMutation({
    mutationFn: (data: AddMedicationData) => {
      const patientIdToUse = patientId || medicalProfile?.patientId;
      if (!patientIdToUse) throw new Error('Patient ID is required');
      return patientProfileService.addMedication(patientIdToUse, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
      setShowMedicationModal(false);
      resetMedicationForm();
      Alert.alert('Success', 'Medication added successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to add medication');
    },
  });

  const uploadReportMutation = useMutation({
    mutationFn: async (data: { name: string; url: string; category: string; notes?: string }) => {
      const patientIdToUse = patientId || medicalProfile?.patientId;
      if (!patientIdToUse) throw new Error('Patient ID is required');
      return patientProfileService.uploadReport(patientIdToUse, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-medical-profile', id, patientId] });
      setShowUploadModal(false);
      Alert.alert('Success', 'Report uploaded successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to upload report');
    },
  });

  // Reset form functions
  const resetConditionForm = () => {
    setConditionData({ condition: '', diagnosisDate: '', status: 'ACTIVE', notes: '' });
    setEditingCondition(null);
  };

  const resetSurgeryForm = () => {
    setSurgeryData({ surgery: '', date: '', hospital: '', surgeon: '', notes: '' });
    setEditingSurgery(null);
  };

  const resetAllergyForm = () => {
    setAllergyData({ allergen: '', severity: 'MILD', reaction: '', notes: '' });
    setEditingAllergy(null);
  };

  const resetMedicationForm = () => {
    setMedicationData({ medication: '', dosage: '', frequency: '', startDate: '', prescriber: '', notes: '' });
    setEditingMedication(null);
  };

  // Handle edit
  const handleEditCondition = (condition: any) => {
    setEditingCondition(condition);
    setConditionData({
      condition: condition.condition,
      diagnosisDate: condition.diagnosisDate || '',
      status: condition.status,
      notes: condition.notes || '',
    });
    setShowConditionModal(true);
  };

  const handleEditSurgery = (surgery: any) => {
    setEditingSurgery(surgery);
    setSurgeryData({
      surgery: surgery.surgery,
      date: surgery.date,
      hospital: surgery.hospital || '',
      surgeon: surgery.surgeon || '',
      notes: surgery.notes || '',
    });
    setShowSurgeryModal(true);
  };

  const handleEditAllergy = (allergy: any) => {
    setEditingAllergy(allergy);
    setAllergyData({
      allergen: allergy.allergen,
      severity: allergy.severity,
      reaction: allergy.reaction || '',
      notes: allergy.notes || '',
    });
    setShowAllergyModal(true);
  };

  const handleEditMedication = (medication: any) => {
    setEditingMedication(medication);
    setMedicationData({
      medication: medication.medication,
      dosage: medication.dosage,
      frequency: medication.frequency,
      startDate: medication.startDate || '',
      prescriber: medication.prescriber || '',
      notes: medication.notes || '',
    });
    setShowMedicationModal(true);
  };

  // Handle upload
  const handleUploadReport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      // In a real app, you would upload the file to storage first
      // For now, we'll use a placeholder URL
      const fileUrl = file.uri;

      uploadReportMutation.mutate({
        name: file.name,
        url: fileUrl,
        category: uploadCategory,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick document');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading medical profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Medical Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Existing Conditions */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Existing Conditions</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                resetConditionForm();
                setShowConditionModal(true);
              }}
            >
              <Ionicons name="add" size={20} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
          {medicalProfile?.existingConditions && medicalProfile.existingConditions.length > 0 ? (
            medicalProfile.existingConditions.map((condition) => (
              <View key={condition.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{condition.condition}</Text>
                  <View style={styles.itemActions}>
                    <TouchableOpacity onPress={() => handleEditCondition(condition)}>
                      <Ionicons name="create-outline" size={18} color={colors.primary.DEFAULT} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert(
                          'Delete Condition',
                          'Are you sure you want to delete this condition?',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Delete',
                              style: 'destructive',
                              onPress: () => deleteConditionMutation.mutate(condition.id),
                            },
                          ]
                        );
                      }}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.status.error} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.itemDetails}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{condition.status}</Text>
                  </View>
                  {condition.diagnosisDate && (
                    <Text style={styles.itemDetail}>
                      Diagnosed: {new Date(condition.diagnosisDate).toLocaleDateString()}
                    </Text>
                  )}
                  {condition.notes && <Text style={styles.itemNotes}>{condition.notes}</Text>}
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No existing conditions recorded</Text>
          )}
        </PremiumCard>

        {/* Past Surgeries */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Past Surgeries</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                resetSurgeryForm();
                setShowSurgeryModal(true);
              }}
            >
              <Ionicons name="add" size={20} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
          {medicalProfile?.pastSurgeries && medicalProfile.pastSurgeries.length > 0 ? (
            medicalProfile.pastSurgeries.map((surgery) => (
              <View key={surgery.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{surgery.surgery}</Text>
                  <View style={styles.itemActions}>
                    <TouchableOpacity onPress={() => handleEditSurgery(surgery)}>
                      <Ionicons name="create-outline" size={18} color={colors.primary.DEFAULT} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemDetail}>
                    Date: {new Date(surgery.date).toLocaleDateString()}
                  </Text>
                  {surgery.hospital && <Text style={styles.itemDetail}>Hospital: {surgery.hospital}</Text>}
                  {surgery.surgeon && <Text style={styles.itemDetail}>Surgeon: {surgery.surgeon}</Text>}
                  {surgery.notes && <Text style={styles.itemNotes}>{surgery.notes}</Text>}
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No past surgeries recorded</Text>
          )}
        </PremiumCard>

        {/* Allergies */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Allergies</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                resetAllergyForm();
                setShowAllergyModal(true);
              }}
            >
              <Ionicons name="add" size={20} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
          {medicalProfile?.allergies && medicalProfile.allergies.length > 0 ? (
            medicalProfile.allergies.map((allergy) => (
              <View key={allergy.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{allergy.allergen}</Text>
                  <View style={styles.itemActions}>
                    <TouchableOpacity onPress={() => handleEditAllergy(allergy)}>
                      <Ionicons name="create-outline" size={18} color={colors.primary.DEFAULT} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.itemDetails}>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor:
                          allergy.severity === 'SEVERE'
                            ? colors.status.error + '20'
                            : allergy.severity === 'MODERATE'
                            ? colors.status.warning + '20'
                            : colors.status.info + '20',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        {
                          color:
                            allergy.severity === 'SEVERE'
                              ? colors.status.error
                              : allergy.severity === 'MODERATE'
                              ? colors.status.warning
                              : colors.status.info,
                        },
                      ]}
                    >
                      {allergy.severity}
                    </Text>
                  </View>
                  {allergy.reaction && <Text style={styles.itemDetail}>Reaction: {allergy.reaction}</Text>}
                  {allergy.notes && <Text style={styles.itemNotes}>{allergy.notes}</Text>}
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No allergies recorded</Text>
          )}
        </PremiumCard>

        {/* Current Medications */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Current Medications</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                resetMedicationForm();
                setShowMedicationModal(true);
              }}
            >
              <Ionicons name="add" size={20} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
          {medicalProfile?.currentMedications && medicalProfile.currentMedications.length > 0 ? (
            medicalProfile.currentMedications.map((medication) => (
              <View key={medication.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{medication.medication}</Text>
                  <View style={styles.itemActions}>
                    <TouchableOpacity onPress={() => handleEditMedication(medication)}>
                      <Ionicons name="create-outline" size={18} color={colors.primary.DEFAULT} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemDetail}>
                    {medication.dosage} - {medication.frequency}
                  </Text>
                  {medication.prescriber && (
                    <Text style={styles.itemDetail}>Prescriber: {medication.prescriber}</Text>
                  )}
                  {medication.startDate && (
                    <Text style={styles.itemDetail}>
                      Started: {new Date(medication.startDate).toLocaleDateString()}
                    </Text>
                  )}
                  {medication.notes && <Text style={styles.itemNotes}>{medication.notes}</Text>}
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No current medications recorded</Text>
          )}
        </PremiumCard>

        {/* Medical Reports */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Medical Reports</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowUploadModal(true)}
            >
              <Ionicons name="cloud-upload-outline" size={20} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
          {medicalProfile?.reports && medicalProfile.reports.length > 0 ? (
            medicalProfile.reports.map((report) => (
              <TouchableOpacity key={report.id} style={styles.reportItem}>
                <Ionicons name="document-text-outline" size={24} color={colors.primary.DEFAULT} />
                <View style={styles.reportInfo}>
                  <Text style={styles.reportName}>{report.name}</Text>
                  <Text style={styles.reportCategory}>{report.category}</Text>
                  <Text style={styles.reportDate}>
                    {new Date(report.uploadDate).toLocaleDateString()}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No medical reports uploaded</Text>
          )}
        </PremiumCard>
      </ScrollView>

      {/* Condition Modal */}
      <Modal
        visible={showConditionModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowConditionModal(false);
          resetConditionForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingCondition ? 'Edit Condition' : 'Add Condition'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowConditionModal(false);
                  resetConditionForm();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Condition *</Text>
                <TextInput
                  style={styles.input}
                  value={conditionData.condition}
                  onChangeText={(text) => setConditionData({ ...conditionData, condition: text })}
                  placeholder="Enter condition name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Diagnosis Date</Text>
                <TextInput
                  style={styles.input}
                  value={conditionData.diagnosisDate}
                  onChangeText={(text) => setConditionData({ ...conditionData, diagnosisDate: text })}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Status</Text>
                <View style={styles.radioGroup}>
                  {(['ACTIVE', 'RESOLVED', 'CHRONIC'] as const).map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.radioOption,
                        conditionData.status === status && styles.radioOptionSelected,
                      ]}
                      onPress={() => setConditionData({ ...conditionData, status })}
                    >
                      <Text
                        style={[
                          styles.radioText,
                          conditionData.status === status && styles.radioTextSelected,
                        ]}
                      >
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={conditionData.notes}
                  onChangeText={(text) => setConditionData({ ...conditionData, notes: text })}
                  placeholder="Additional notes"
                  placeholderTextColor={colors.text.tertiary}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <PremiumButton
                title={editingCondition ? 'Update' : 'Add'}
                onPress={() => {
                  if (!conditionData.condition.trim()) {
                    Alert.alert('Error', 'Condition name is required');
                    return;
                  }
                  if (editingCondition) {
                    updateConditionMutation.mutate({
                      conditionId: editingCondition.id,
                      data: conditionData,
                    });
                  } else {
                    addConditionMutation.mutate(conditionData);
                  }
                }}
                loading={addConditionMutation.isPending || updateConditionMutation.isPending}
                style={styles.modalSaveButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Surgery Modal */}
      <Modal
        visible={showSurgeryModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowSurgeryModal(false);
          resetSurgeryForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingSurgery ? 'Edit Surgery' : 'Add Surgery'}</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowSurgeryModal(false);
                  resetSurgeryForm();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Surgery *</Text>
                <TextInput
                  style={styles.input}
                  value={surgeryData.surgery}
                  onChangeText={(text) => setSurgeryData({ ...surgeryData, surgery: text })}
                  placeholder="Enter surgery name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Date *</Text>
                <TextInput
                  style={styles.input}
                  value={surgeryData.date}
                  onChangeText={(text) => setSurgeryData({ ...surgeryData, date: text })}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Hospital</Text>
                <TextInput
                  style={styles.input}
                  value={surgeryData.hospital}
                  onChangeText={(text) => setSurgeryData({ ...surgeryData, hospital: text })}
                  placeholder="Enter hospital name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Surgeon</Text>
                <TextInput
                  style={styles.input}
                  value={surgeryData.surgeon}
                  onChangeText={(text) => setSurgeryData({ ...surgeryData, surgeon: text })}
                  placeholder="Enter surgeon name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={surgeryData.notes}
                  onChangeText={(text) => setSurgeryData({ ...surgeryData, notes: text })}
                  placeholder="Additional notes"
                  placeholderTextColor={colors.text.tertiary}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <PremiumButton
                title={editingSurgery ? 'Update' : 'Add'}
                onPress={() => {
                  if (!surgeryData.surgery.trim() || !surgeryData.date.trim()) {
                    Alert.alert('Error', 'Surgery name and date are required');
                    return;
                  }
                  addSurgeryMutation.mutate(surgeryData);
                }}
                loading={addSurgeryMutation.isPending}
                style={styles.modalSaveButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Allergy Modal */}
      <Modal
        visible={showAllergyModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowAllergyModal(false);
          resetAllergyForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingAllergy ? 'Edit Allergy' : 'Add Allergy'}</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowAllergyModal(false);
                  resetAllergyForm();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Allergen *</Text>
                <TextInput
                  style={styles.input}
                  value={allergyData.allergen}
                  onChangeText={(text) => setAllergyData({ ...allergyData, allergen: text })}
                  placeholder="Enter allergen name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Severity</Text>
                <View style={styles.radioGroup}>
                  {(['MILD', 'MODERATE', 'SEVERE'] as const).map((severity) => (
                    <TouchableOpacity
                      key={severity}
                      style={[
                        styles.radioOption,
                        allergyData.severity === severity && styles.radioOptionSelected,
                      ]}
                      onPress={() => setAllergyData({ ...allergyData, severity })}
                    >
                      <Text
                        style={[
                          styles.radioText,
                          allergyData.severity === severity && styles.radioTextSelected,
                        ]}
                      >
                        {severity}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Reaction</Text>
                <TextInput
                  style={styles.input}
                  value={allergyData.reaction}
                  onChangeText={(text) => setAllergyData({ ...allergyData, reaction: text })}
                  placeholder="Describe the reaction"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={allergyData.notes}
                  onChangeText={(text) => setAllergyData({ ...allergyData, notes: text })}
                  placeholder="Additional notes"
                  placeholderTextColor={colors.text.tertiary}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <PremiumButton
                title={editingAllergy ? 'Update' : 'Add'}
                onPress={() => {
                  if (!allergyData.allergen.trim()) {
                    Alert.alert('Error', 'Allergen name is required');
                    return;
                  }
                  addAllergyMutation.mutate(allergyData);
                }}
                loading={addAllergyMutation.isPending}
                style={styles.modalSaveButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Medication Modal */}
      <Modal
        visible={showMedicationModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowMedicationModal(false);
          resetMedicationForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingMedication ? 'Edit Medication' : 'Add Medication'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowMedicationModal(false);
                  resetMedicationForm();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Medication *</Text>
                <TextInput
                  style={styles.input}
                  value={medicationData.medication}
                  onChangeText={(text) => setMedicationData({ ...medicationData, medication: text })}
                  placeholder="Enter medication name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Dosage *</Text>
                <TextInput
                  style={styles.input}
                  value={medicationData.dosage}
                  onChangeText={(text) => setMedicationData({ ...medicationData, dosage: text })}
                  placeholder="e.g., 10mg"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Frequency *</Text>
                <TextInput
                  style={styles.input}
                  value={medicationData.frequency}
                  onChangeText={(text) => setMedicationData({ ...medicationData, frequency: text })}
                  placeholder="e.g., Twice daily"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Start Date</Text>
                <TextInput
                  style={styles.input}
                  value={medicationData.startDate}
                  onChangeText={(text) => setMedicationData({ ...medicationData, startDate: text })}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Prescriber</Text>
                <TextInput
                  style={styles.input}
                  value={medicationData.prescriber}
                  onChangeText={(text) => setMedicationData({ ...medicationData, prescriber: text })}
                  placeholder="Enter prescriber name"
                  placeholderTextColor={colors.text.tertiary}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={medicationData.notes}
                  onChangeText={(text) => setMedicationData({ ...medicationData, notes: text })}
                  placeholder="Additional notes"
                  placeholderTextColor={colors.text.tertiary}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <PremiumButton
                title={editingMedication ? 'Update' : 'Add'}
                onPress={() => {
                  if (
                    !medicationData.medication.trim() ||
                    !medicationData.dosage.trim() ||
                    !medicationData.frequency.trim()
                  ) {
                    Alert.alert('Error', 'Medication, dosage, and frequency are required');
                    return;
                  }
                  addMedicationMutation.mutate(medicationData);
                }}
                loading={addMedicationMutation.isPending}
                style={styles.modalSaveButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Upload Report Modal */}
      <Modal
        visible={showUploadModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUploadModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Report</Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Category</Text>
                <View style={styles.categoryGrid}>
                  {REPORT_CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat.value}
                      style={[
                        styles.categoryOption,
                        uploadCategory === cat.value && styles.categoryOptionSelected,
                      ]}
                      onPress={() => setUploadCategory(cat.value)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          uploadCategory === cat.value && styles.categoryTextSelected,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <PremiumButton
                title="Select File"
                onPress={handleUploadReport}
                loading={uploadReportMutation.isPending}
                style={styles.modalSaveButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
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
    backgroundColor: colors.background.secondary,
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.base,
  },
  sectionCard: {
    marginBottom: spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  addButton: {
    padding: spacing.xs,
  },
  itemCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  itemTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    flex: 1,
  },
  itemActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  itemDetails: {
    marginTop: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    backgroundColor: colors.primary.subtle,
    marginBottom: spacing.xs,
  },
  badgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
    textTransform: 'uppercase',
  },
  itemDetail: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  itemNotes: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  reportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  reportInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  reportName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  reportCategory: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  reportDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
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
    paddingBottom: spacing.xl,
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
  modalScrollView: {
    maxHeight: 500,
    padding: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  radioGroup: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  radioOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
  },
  radioOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  radioText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  radioTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryOption: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.background.secondary,
  },
  categoryOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  categoryText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  categoryTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  modalSaveButton: {
    marginTop: spacing.md,
  },
});
