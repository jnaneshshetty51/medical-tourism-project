/**
 * Document Viewer Component
 * Supports PDF and image viewing with OCR capabilities
 */

import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { extractTextFromImage } from '../../services/ocr';

interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  size?: number;
}

interface DocumentViewerProps {
  visible: boolean;
  document: Document | null;
  onClose: () => void;
}

export default function DocumentViewer({ visible, document, onClose }: DocumentViewerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string | null>(null);
  const [extractingText, setExtractingText] = useState(false);

  if (!document) return null;

  const isPDF = document.type === 'application/pdf' || document.url.toLowerCase().endsWith('.pdf');
  const isImage = document.type?.startsWith('image/') ||
    /\.(jpg|jpeg|png|gif|webp)$/i.test(document.url);

  const handleExtractText = async () => {
    if (!isImage) {
      Alert.alert('Info', 'Text extraction is only available for images');
      return;
    }

    setExtractingText(true);
    try {
      const text = await extractTextFromImage(document.url);
      setOcrText(text);
      if (!text || text.trim().length === 0) {
        Alert.alert('No Text Found', 'Could not extract any text from this image. The image might not contain readable text.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to extract text from image');
    } finally {
      setExtractingText(false);
    }
  };

  const handleDownload = async () => {
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(document.url);
      } else {
        Alert.alert('Download', 'Download functionality not available on this device');
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to download document');
    }
  };

  const renderContent = () => {
    if (isPDF) {
      return (
        <WebView
          source={{ uri: document.url }}
          style={styles.webview}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            setError(nativeEvent.description || 'Failed to load PDF');
            setLoading(false);
          }}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading PDF...</Text>
            </View>
          )}
        />
      );
    }

    if (isImage) {
      return (
        <ScrollView
          style={styles.imageContainer}
          contentContainerStyle={styles.imageContent}
          maximumZoomScale={3}
          minimumZoomScale={1}
        >
          <Image
            source={{ uri: document.url }}
            style={styles.image}
            resizeMode="contain"
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setError('Failed to load image');
              setLoading(false);
            }}
          />
        </ScrollView>
      );
    }

    return (
      <View style={styles.unsupportedContainer}>
        <Ionicons name="document-outline" size={64} color="#ccc" />
        <Text style={styles.unsupportedText}>Preview not available</Text>
        <Text style={styles.unsupportedSubtext}>
          File type: {document.type || 'Unknown'}
        </Text>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {document.name}
            </Text>
            {document.size && (
              <Text style={styles.headerSubtitle}>
                {(document.size / 1024 / 1024).toFixed(2)} MB
              </Text>
            )}
          </View>
          <View style={styles.headerActions}>
            {isImage && (
              <TouchableOpacity
                onPress={handleExtractText}
                style={styles.actionButton}
                disabled={extractingText}
              >
                {extractingText ? (
                  <ActivityIndicator size="small" color="#007AFF" />
                ) : (
                  <Ionicons name="text-outline" size={24} color="#007AFF" />
                )}
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleDownload} style={styles.actionButton}>
              <Ionicons name="download-outline" size={24} color="#007AFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* OCR Text Display */}
        {ocrText && (
          <View style={styles.ocrContainer}>
            <View style={styles.ocrHeader}>
              <Ionicons name="text" size={20} color="#007AFF" />
              <Text style={styles.ocrTitle}>Extracted Text</Text>
              <TouchableOpacity onPress={() => setOcrText(null)} style={styles.closeOcrButton}>
                <Ionicons name="close" size={18} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.ocrTextContainer}>
              <Text style={styles.ocrText}>{ocrText}</Text>
            </ScrollView>
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          )}
          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={48} color="#FF3B30" />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={() => {
                setError(null);
                setLoading(true);
              }}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            renderContent()
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 12,
  },
  closeButton: {
    padding: 8,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  ocrContainer: {
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    maxHeight: 200,
  },
  ocrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  ocrTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  closeOcrButton: {
    padding: 4,
  },
  ocrTextContainer: {
    maxHeight: 150,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  ocrText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  content: {
    flex: 1,
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
    backgroundColor: '#fff',
  },
  imageContainer: {
    flex: 1,
  },
  imageContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  unsupportedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
  },
  unsupportedText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  unsupportedSubtext: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
