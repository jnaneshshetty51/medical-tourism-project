/**
 * Patient App - Case Documents Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsService } from '@services/api/documents';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import EmptyState from '@components/common/EmptyState';
import DocumentViewer from '@components/documents/DocumentViewer';

export default function CaseDocumentsScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any | null>(null);
  const [viewerVisible, setViewerVisible] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['case-documents', caseId],
    queryFn: () => documentsService.getByCaseId(caseId!),
    enabled: !!caseId,
  });

  const uploadMutation = useMutation({
    mutationFn: (file: FormData) => documentsService.upload(caseId!, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-documents', caseId] });
      Alert.alert('Success', 'Document uploaded successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to upload document');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ queryKey: ['case-documents', caseId] });
    setRefreshing(false);
  };

  const handleUpload = async () => {
    try {
      Alert.alert(
        'Upload Document',
        'Choose upload type',
        [
          { text: 'Document', onPress: pickDocument },
          { text: 'Photo', onPress: pickImage },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to upload');
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream',
      } as any);

      uploadMutation.mutate(formData);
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
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        name: `photo_${Date.now()}.jpg`,
        type: 'image/jpeg',
      } as any);

      uploadMutation.mutate(formData);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick image');
    }
  };

  const handleViewDocument = (item: any) => {
    setSelectedDocument({
      id: item.id,
      name: item.name,
      url: item.url,
      type: item.type,
      size: item.size,
    });
    setViewerVisible(true);
  };

  const handleDownload = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this file');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to open file');
    }
  };

  const renderDocument = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.documentCard}
      onPress={() => handleViewDocument(item)}
    >
      <View style={styles.documentHeader}>
        <Ionicons
          name={item.type?.startsWith('image') ? 'image' : 'document-text'}
          size={24}
          color="#007AFF"
        />
        <View style={styles.documentInfo}>
          <Text style={styles.documentName}>{item.name}</Text>
          <Text style={styles.documentMeta}>
            {item.type} • {(item.size / 1024).toFixed(2)} KB
          </Text>
          {item.category && (
            <Text style={styles.documentCategory}>{item.category}</Text>
          )}
        </View>
      </View>
      <View style={styles.documentFooter}>
        <Text style={styles.documentDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <View style={styles.documentActions}>
          {item.type?.startsWith('image') && (
            <Ionicons name="text-outline" size={18} color="#007AFF" style={styles.actionIcon} />
          )}
          <Ionicons name="eye-outline" size={20} color="#007AFF" />
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading documents...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading documents</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Case Documents</Text>
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={handleUpload}
          disabled={uploadMutation.isPending}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={data?.documents || []}
        renderItem={renderDocument}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="No Documents Yet"
            description="Upload medical reports, scans, prescriptions, and other documents related to your case"
            actionLabel="Upload Document"
            onAction={handleUpload}
            actionLoading={uploadMutation.isPending}
            tips={['Accepted formats: PDF, JPG, PNG, DOC, DOCX', 'Maximum file size: 10MB', 'Tap documents to view and extract text from images']}
          />
        }
      />

      {/* Document Viewer Modal */}
      <DocumentViewer
        visible={viewerVisible}
        document={selectedDocument}
        onClose={() => {
          setViewerVisible(false);
          setSelectedDocument(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  uploadButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  documentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  documentHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  documentMeta: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  documentCategory: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  documentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  documentDate: {
    fontSize: 12,
    color: '#999',
  },
  documentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionIcon: {
    marginRight: 4,
  },
  error: {
    color: '#ff3b30',
    fontSize: 16,
  },
});
