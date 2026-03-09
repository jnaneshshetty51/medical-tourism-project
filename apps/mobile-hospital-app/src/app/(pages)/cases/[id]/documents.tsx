/**
 * Hospital App - Case Documents Screen
 * Enhanced with category selection, download, preview, and filtering
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Linking,
  Modal,
  TextInput,
  Switch,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsService } from '../../../../services/api/documents';
import apiClient from '../../../../services/api/client';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { colors, spacing, typography, shadows } from '../../../../theme';

// Document categories
const DOCUMENT_CATEGORIES = [
  { value: 'TREATMENT_PLAN', label: 'Treatment Plan', icon: 'medical' },
  { value: 'MEDICAL_REPORT', label: 'Medical Report', icon: 'document-text' },
  { value: 'LAB_REPORT', label: 'Lab Report', icon: 'flask' },
  { value: 'PRESCRIPTION', label: 'Prescription', icon: 'receipt' },
  { value: 'PASSPORT', label: 'Passport', icon: 'id-card' },
  { value: 'VISA', label: 'Visa', icon: 'airplane' },
  { value: 'ID_PROOF', label: 'ID Proof', icon: 'card' },
  { value: 'INSURANCE', label: 'Insurance', icon: 'shield' },
  { value: 'CONSENT_FORM', label: 'Consent Form', icon: 'checkbox' },
  { value: 'DISCHARGE_SUMMARY', label: 'Discharge Summary', icon: 'file-tray-full' },
  { value: 'XRAY', label: 'X-Ray', icon: 'scan' },
  { value: 'CT_SCAN', label: 'CT Scan', icon: 'scan' },
  { value: 'MRI', label: 'MRI', icon: 'scan' },
  { value: 'OTHER', label: 'Other', icon: 'document' },
];

export default function CaseDocumentsScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('OTHER');
  const [visibleToPatient, setVisibleToPatient] = useState(false);
  const [documentNotes, setDocumentNotes] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestCategory, setRequestCategory] = useState<string>('OTHER');
  const [requestDescription, setRequestDescription] = useState('');
  const [requestDueDate, setRequestDueDate] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['case-documents', caseId],
    queryFn: () => documentsService.getByCaseId(caseId!),
  });

  const { data: requestsData } = useQuery({
    queryKey: ['case-document-requests', caseId],
    queryFn: () => documentsService.getRequests(caseId!),
  });

  // Filter documents by category
  const filteredDocuments = categoryFilter
    ? data?.documents.filter((doc) => doc.category === categoryFilter) || []
    : data?.documents || [];

  const uploadFileMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiClient.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to upload file to storage');
    },
  });

  const createDocumentMutation = useMutation({
    mutationFn: (data: any) => documentsService.upload(caseId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-documents', caseId] });
      Alert.alert('Success', 'Document uploaded successfully');
      setShowUploadModal(false);
      setSelectedCategory('OTHER');
      setVisibleToPatient(false);
      setDocumentNotes('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to create document record');
    },
  });

  const requestDocumentMutation = useMutation({
    mutationFn: (data: any) => documentsService.requestDocument(caseId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-document-requests', caseId] });
      Alert.alert('Success', 'Document request sent to patient');
      setShowRequestModal(false);
      setRequestCategory('OTHER');
      setRequestDescription('');
      setRequestDueDate('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to request document');
    },
  });

  const cancelRequestMutation = useMutation({
    mutationFn: (requestId: string) => documentsService.cancelRequest(caseId!, requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-document-requests', caseId] });
      Alert.alert('Success', 'Document request cancelled');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to cancel request');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ queryKey: ['case-documents', caseId] });
    setRefreshing(false);
  };

  const handleUpload = () => {
    setShowUploadModal(true);
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      await uploadAndCreateDocument(file, 'document');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick document');
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      await uploadAndCreateDocument(
        {
          uri: file.uri,
          name: `photo_${Date.now()}.jpg`,
          mimeType: 'image/jpeg',
          size: file.fileSize || 0,
        },
        'image'
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick image');
    }
  };

  const uploadAndCreateDocument = async (file: any, type: 'document' | 'image') => {
    try {
      // Step 1: Upload file to storage
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || (type === 'image' ? 'image/jpeg' : 'application/octet-stream'),
      } as any);
      formData.append('bucket', 'documents');

      const uploadResult = await uploadFileMutation.mutateAsync(formData);

      // Step 2: Create document record with the URL
      const documentData = {
        name: file.name || uploadResult.fileName,
        url: uploadResult.url,
        type: uploadResult.mimeType || file.mimeType,
        size: uploadResult.fileSize || file.size,
        category: selectedCategory,
        visibleToPatient,
        notes: documentNotes || undefined,
      };

      await createDocumentMutation.mutateAsync(documentData);
    } catch (error: any) {
      // Error already handled in mutation onError
      console.error('Error in upload flow:', error);
    }
  };

  const handleDownload = async (document: any) => {
    try {
      setDownloadingId(document.id);
      
      // Check if we can share (for iOS/Android native sharing)
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (isAvailable) {
        // Download file to cache
        const FS = FileSystem as any;
        const fileUri = (FS.documentDirectory ?? FS.cacheDirectory ?? '') + document.name;
        const downloadResult = await FileSystem.downloadAsync(document.url, fileUri);
        
        // Share the file
        await Sharing.shareAsync(downloadResult.uri, {
          mimeType: document.type,
          dialogTitle: `Share ${document.name}`,
        });
      } else {
        // Fallback to opening URL
        const supported = await Linking.canOpenURL(document.url);
        if (supported) {
          await Linking.openURL(document.url);
        } else {
          Alert.alert('Error', 'Cannot open this file');
        }
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to download file');
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePreview = (document: any) => {
    setPreviewDocument(document);
    setShowPreviewModal(true);
  };

  const renderDocument = ({ item }: { item: any }) => {
    const category = DOCUMENT_CATEGORIES.find((cat) => cat.value === item.category);
    const isImage = item.type?.startsWith('image/');
    const isPdf = item.type === 'application/pdf' || item.name?.endsWith('.pdf');

    return (
      <View style={styles.documentCard}>
        <TouchableOpacity
          style={styles.documentHeader}
          onPress={() => handlePreview(item)}
        >
          <View style={styles.documentIconContainer}>
            <Ionicons
              name={
                isImage
                  ? 'image'
                  : isPdf
                  ? 'document-text'
                  : (category?.icon || 'document') as any
              }
              size={28}
              color={colors.primary.DEFAULT}
            />
          </View>
          <View style={styles.documentInfo}>
            <Text style={styles.documentName} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={styles.documentMeta}>
              {item.type} • {(item.size / 1024).toFixed(2)} KB
            </Text>
            {item.category && (
              <View style={styles.categoryBadge}>
                <Ionicons
                  name={(category?.icon || 'document') as any}
                  size={12}
                  color={colors.primary.DEFAULT}
                />
                <Text style={styles.documentCategory}>{category?.label || item.category}</Text>
              </View>
            )}
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
        </TouchableOpacity>
        <View style={styles.documentFooter}>
          <Text style={styles.documentDate}>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
          <View style={styles.documentActions}>
            {item.visibleToPatient && (
              <View style={styles.visibleBadge}>
                <Ionicons name="eye" size={12} color={colors.status.success} />
                <Text style={styles.visibleText}>Visible to patient</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleDownload(item)}
              disabled={downloadingId === item.id}
            >
              {downloadingId === item.id ? (
                <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
              ) : (
                <Ionicons name="download-outline" size={20} color={colors.primary.DEFAULT} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading documents...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading documents</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Case Documents</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerActionButton}
            onPress={() => setShowRequestModal(true)}
          >
            <Ionicons name="mail-outline" size={24} color={colors.secondary.DEFAULT} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleUpload}
            disabled={uploadFileMutation.isPending || createDocumentMutation.isPending}
          >
            {uploadFileMutation.isPending || createDocumentMutation.isPending ? (
              <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
            ) : (
              <Ionicons name="add-circle" size={28} color={colors.primary.DEFAULT} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Pending Document Requests */}
      {requestsData?.requests && requestsData.requests.filter((r: any) => r.status === 'PENDING').length > 0 && (
        <View style={styles.requestsSection}>
          <Text style={styles.requestsTitle}>Pending Document Requests</Text>
          {requestsData.requests
            .filter((r: any) => r.status === 'PENDING')
            .map((request: any) => {
              const category = DOCUMENT_CATEGORIES.find((cat) => cat.value === request.category);
              return (
                <View key={request.id} style={styles.requestCard}>
                  <View style={styles.requestInfo}>
                    <Ionicons
                      name={category?.icon as any || 'document'}
                      size={20}
                      color={colors.secondary.DEFAULT}
                    />
                    <View style={styles.requestDetails}>
                      <Text style={styles.requestCategory}>{category?.label || request.category}</Text>
                      {request.description && (
                        <Text style={styles.requestDescription}>{request.description}</Text>
                      )}
                      <Text style={styles.requestDate}>
                        Requested: {new Date(request.requestedAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.cancelRequestButton}
                    onPress={() => {
                      Alert.alert(
                        'Cancel Request',
                        'Are you sure you want to cancel this document request?',
                        [
                          { text: 'No', style: 'cancel' },
                          { text: 'Yes', onPress: () => cancelRequestMutation.mutate(request.id) },
                        ]
                      );
                    }}
                  >
                    <Ionicons name="close-circle" size={20} color={colors.status.error} />
                  </TouchableOpacity>
                </View>
              );
            })}
        </View>
      )}

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryFilter}
        contentContainerStyle={styles.categoryFilterContent}
      >
        <TouchableOpacity
          style={[
            styles.categoryChip,
            !categoryFilter && styles.categoryChipActive,
          ]}
          onPress={() => setCategoryFilter(null)}
        >
          <Text
            style={[
              styles.categoryChipText,
              !categoryFilter && styles.categoryChipTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        {DOCUMENT_CATEGORIES.map((category) => {
          const count = data?.documents.filter((doc) => doc.category === category.value).length || 0;
          if (count === 0) return null;
          return (
            <TouchableOpacity
              key={category.value}
              style={[
                styles.categoryChip,
                categoryFilter === category.value && styles.categoryChipActive,
              ]}
              onPress={() =>
                setCategoryFilter(categoryFilter === category.value ? null : category.value)
              }
            >
              <Ionicons
                name={category.icon as any}
                size={16}
                color={
                  categoryFilter === category.value
                    ? colors.text.inverse
                    : colors.text.secondary
                }
              />
              <Text
                style={[
                  styles.categoryChipText,
                  categoryFilter === category.value && styles.categoryChipTextActive,
                ]}
              >
                {category.label} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={filteredDocuments}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>
              {categoryFilter ? 'No documents in this category' : 'No documents yet'}
            </Text>
            <TouchableOpacity style={styles.uploadButton} onPress={handleUpload}>
              <Text style={styles.uploadText}>Upload Document</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Upload Modal */}
      <Modal
        visible={showUploadModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUploadModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Document</Text>
              <TouchableOpacity onPress={() => setShowUploadModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Category Selection */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Category *</Text>
                <View style={styles.categoryGrid}>
                  {DOCUMENT_CATEGORIES.map((category) => (
                    <TouchableOpacity
                      key={category.value}
                      style={[
                        styles.categoryOption,
                        selectedCategory === category.value && styles.categoryOptionSelected,
                      ]}
                      onPress={() => setSelectedCategory(category.value)}
                    >
                      <Ionicons
                        name={category.icon as any}
                        size={20}
                        color={
                          selectedCategory === category.value
                            ? colors.text.inverse
                            : colors.text.secondary
                        }
                      />
                      <Text
                        style={[
                          styles.categoryOptionText,
                          selectedCategory === category.value && styles.categoryOptionTextSelected,
                        ]}
                      >
                        {category.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Notes */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Notes (Optional)</Text>
                <TextInput
                  style={styles.notesInput}
                  placeholder="Add notes about this document..."
                  value={documentNotes}
                  onChangeText={setDocumentNotes}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Visible to Patient */}
              <View style={styles.modalSection}>
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.modalLabel}>Visible to Patient</Text>
                    <Text style={styles.switchDescription}>
                      Allow the patient to view this document
                    </Text>
                  </View>
                  <Switch
                    value={visibleToPatient}
                    onValueChange={setVisibleToPatient}
                    trackColor={{
                      false: colors.gray[300],
                      true: colors.primary[100],
                    }}
                    thumbColor={visibleToPatient ? colors.primary.DEFAULT : colors.gray[400]}
                  />
                </View>
              </View>

              {/* Upload Buttons */}
              <View style={styles.uploadButtons}>
                <TouchableOpacity
                  style={[styles.uploadButtonLarge, styles.uploadButtonDocument]}
                  onPress={pickDocument}
                  disabled={uploadFileMutation.isPending}
                >
                  <Ionicons name="document" size={24} color={colors.text.inverse} />
                  <Text style={styles.uploadButtonText}>Upload Document</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.uploadButtonLarge, styles.uploadButtonImage]}
                  onPress={pickImage}
                  disabled={uploadFileMutation.isPending}
                >
                  <Ionicons name="image" size={24} color={colors.text.inverse} />
                  <Text style={styles.uploadButtonText}>Upload Photo</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Preview Modal */}
      <Modal
        visible={showPreviewModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPreviewModal(false)}
      >
        <View style={styles.previewOverlay}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle} numberOfLines={1}>
              {previewDocument?.name}
            </Text>
            <View style={styles.previewActions}>
              <TouchableOpacity
                style={styles.previewActionButton}
                onPress={() => previewDocument && handleDownload(previewDocument)}
              >
                <Ionicons name="download" size={24} color={colors.text.inverse} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.previewActionButton}
                onPress={() => setShowPreviewModal(false)}
              >
                <Ionicons name="close" size={24} color={colors.text.inverse} />
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView style={styles.previewContent} contentContainerStyle={styles.previewContentContainer}>
            {previewDocument?.type?.startsWith('image/') ? (
              <Image
                source={{ uri: previewDocument.url }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.previewPlaceholder}>
                <Ionicons name="document-text" size={64} color={colors.gray[400]} />
                <Text style={styles.previewPlaceholderText}>
                  Preview not available for this file type
                </Text>
                <TouchableOpacity
                  style={styles.previewDownloadButton}
                  onPress={() => previewDocument && handleDownload(previewDocument)}
                >
                  <Ionicons name="download" size={20} color={colors.text.inverse} />
                  <Text style={styles.previewDownloadText}>Download to View</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Request Document Modal */}
      <Modal
        visible={showRequestModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRequestModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Document</Text>
              <TouchableOpacity onPress={() => setShowRequestModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Category Selection */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Document Category *</Text>
                <View style={styles.categoryGrid}>
                  {DOCUMENT_CATEGORIES.map((category) => (
                    <TouchableOpacity
                      key={category.value}
                      style={[
                        styles.categoryOption,
                        requestCategory === category.value && styles.categoryOptionSelected,
                      ]}
                      onPress={() => setRequestCategory(category.value)}
                    >
                      <Ionicons
                        name={category.icon as any}
                        size={20}
                        color={
                          requestCategory === category.value
                            ? colors.text.inverse
                            : colors.text.secondary
                        }
                      />
                      <Text
                        style={[
                          styles.categoryOptionText,
                          requestCategory === category.value && styles.categoryOptionTextSelected,
                        ]}
                      >
                        {category.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Description */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Description *</Text>
                <TextInput
                  style={styles.notesInput}
                  placeholder="Describe what document you need from the patient..."
                  value={requestDescription}
                  onChangeText={setRequestDescription}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Due Date */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Due Date (Optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  value={requestDueDate}
                  onChangeText={setRequestDueDate}
                  placeholderTextColor={colors.text.tertiary}
                />
                <Text style={styles.helpText}>
                  Leave empty for no specific due date
                </Text>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  requestDocumentMutation.isPending && styles.submitButtonDisabled,
                ]}
                onPress={() => {
                  if (!requestDescription.trim()) {
                    Alert.alert('Validation Error', 'Please provide a description');
                    return;
                  }
                  requestDocumentMutation.mutate({
                    category: requestCategory,
                    description: requestDescription.trim(),
                    dueDate: requestDueDate || undefined,
                  });
                }}
                disabled={requestDocumentMutation.isPending}
              >
                <Text style={styles.submitButtonText}>
                  {requestDocumentMutation.isPending ? 'Sending...' : 'Send Request'}
                </Text>
              </TouchableOpacity>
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
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  headerActionButton: {
    padding: spacing.xs,
  },
  requestsSection: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  requestsTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.secondary.subtle,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.secondary.light,
  },
  requestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  requestDetails: {
    flex: 1,
  },
  requestCategory: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  requestDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  requestDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  cancelRequestButton: {
    padding: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  helpText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  submitButton: {
    backgroundColor: colors.secondary.DEFAULT,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.base,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  categoryFilter: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  categoryFilterContent: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  categoryChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  categoryChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  categoryChipTextActive: {
    color: colors.text.inverse,
  },
  list: {
    padding: spacing.base,
  },
  documentCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  documentHeader: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    gap: spacing.base,
  },
  documentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  documentMeta: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
  },
  documentCategory: {
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  documentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  documentDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  documentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  visibleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: colors.status.success + '20',
  },
  visibleText: {
    fontSize: typography.fontSize.xs,
    color: colors.status.success,
    fontWeight: typography.fontWeight.medium,
  },
  actionButton: {
    padding: spacing.xs,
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
    marginBottom: spacing.xl,
  },
  uploadButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  uploadText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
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
    maxHeight: '90%',
    ...shadows.lg,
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
  modalBody: {
    padding: spacing.xl,
  },
  modalSection: {
    marginBottom: spacing.xl,
  },
  modalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.background.secondary,
    minWidth: '45%',
  },
  categoryOptionSelected: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  categoryOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  categoryOptionTextSelected: {
    color: colors.text.inverse,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
    minHeight: 80,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  switchDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  uploadButtons: {
    gap: spacing.md,
    marginTop: spacing.base,
  },
  uploadButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
  },
  uploadButtonDocument: {
    backgroundColor: colors.primary.DEFAULT,
  },
  uploadButtonImage: {
    backgroundColor: colors.secondary.DEFAULT,
  },
  uploadButtonText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  // Preview Modal
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    paddingTop: spacing.xl,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  previewTitle: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.inverse,
    marginRight: spacing.md,
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  previewActionButton: {
    padding: spacing.xs,
  },
  previewContent: {
    flex: 1,
  },
  previewContentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.base,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    minHeight: 400,
  },
  previewPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  previewPlaceholderText: {
    fontSize: typography.fontSize.base,
    color: colors.gray[400],
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  previewDownloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  previewDownloadText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
