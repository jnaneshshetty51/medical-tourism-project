import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';

interface FileAttachment {
    id: string;
    name: string;
    size: string;
    type: string;
    uri: string;
}

interface WizardStep3Props {
    files: FileAttachment[];
    onAddFile: (file: FileAttachment) => void;
    onRemoveFile: (id: string) => void;
}

export default function WizardStep3({ files, onAddFile, onRemoveFile }: WizardStep3Props) {
    const handleUpload = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['application/pdf', 'image/*'],
                copyToCacheDirectory: true,
            });

            if (result.canceled) {
                return;
            }

            const asset = result.assets[0];
            const sizeInMB = (asset.size || 0) / (1024 * 1024);

            const newFile: FileAttachment = {
                id: Date.now().toString(),
                name: asset.name,
                size: sizeInMB < 1 ? `${(sizeInMB * 1024).toFixed(0)} KB` : `${sizeInMB.toFixed(1)} MB`,
                type: asset.mimeType || 'unknown',
                uri: asset.uri
            };

            onAddFile(newFile);
        } catch (err) {
            console.error('Error picking document:', err);
            Alert.alert('Error', 'Failed to select document');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Upload Reports</Text>
            <Text style={styles.subtitle}>Attach any relevant medical reports, X-rays, or prescriptions.</Text>

            <TouchableOpacity style={styles.uploadArea} onPress={handleUpload}>
                <View style={styles.uploadIconCircle}>
                    <Ionicons name="cloud-upload-outline" size={32} color="#007AFF" />
                </View>
                <Text style={styles.uploadTitle}>Tap to Upload</Text>
                <Text style={styles.uploadSubtitle}>PDF, JPG, PNG (Max 10MB)</Text>
            </TouchableOpacity>

            {files.length > 0 && (
                <View style={styles.fileList}>
                    <Text style={styles.listTitle}>Attached Files ({files.length})</Text>
                    {files.map((file) => (
                        <View key={file.id} style={styles.fileCard}>
                            <View style={styles.fileIcon}>
                                <Ionicons name="document-text" size={24} color="#007AFF" />
                            </View>
                            <View style={styles.fileInfo}>
                                <Text style={styles.fileName}>{file.name}</Text>
                                <Text style={styles.fileSize}>{file.size}</Text>
                            </View>
                            <TouchableOpacity onPress={() => onRemoveFile(file.id)}>
                                <Ionicons name="close-circle" size={20} color="#999" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 24,
    },
    uploadArea: {
        borderWidth: 2,
        borderColor: '#e5e5e5',
        borderStyle: 'dashed',
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
        backgroundColor: '#fafafa',
        marginBottom: 24,
    },
    uploadIconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#eff6ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    uploadTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    uploadSubtitle: {
        fontSize: 14,
        color: '#999',
    },
    fileList: {
        flex: 1,
    },
    listTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginBottom: 12,
    },
    fileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    fileIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    fileInfo: {
        flex: 1,
    },
    fileName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1a1a1a',
        marginBottom: 2,
    },
    fileSize: {
        fontSize: 12,
        color: '#999',
    },
});
