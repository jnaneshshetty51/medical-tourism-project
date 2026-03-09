import { View, StyleSheet, FlatList, Alert, Linking, TouchableOpacity } from 'react-native';
import { Text, List, FAB, useTheme, ProgressBar, Surface, IconButton } from 'react-native-paper';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { documentService, Document } from '../../services/documentService';
import { caseService } from '../../services/caseService';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

export default function DocumentsScreen() {
    const theme = useTheme();
    const queryClient = useQueryClient();
    const [uploading, setUploading] = useState(false);

    const { data: documents, isLoading: isLoadingDocuments, error: documentsError, refetch: refetchDocuments } = useQuery({
        queryKey: ['documents'],
        queryFn: () => documentService.getAllDocuments(),
    });

    const { data: cases } = useQuery({
        queryKey: ['cases'],
        queryFn: () => caseService.getCases(),
    });

    const handleUpload = async () => {
        const activeCases = (cases ?? []).filter(
            (c: any) => c.status !== 'COMPLETED' && c.status !== 'CANCELLED'
        );
        if (activeCases.length === 0) {
            Alert.alert('No Active Cases', 'Please create a case first before uploading documents.');
            return;
        }

        const pickCase = (): Promise<any | null> => {
            if (activeCases.length === 1) return Promise.resolve(activeCases[0]);
            return new Promise((resolve) => {
                Alert.alert(
                    'Select Case',
                    'Attach this document to which case?',
                    [
                        ...activeCases.slice(0, 3).map((c: any) => ({
                            text: c.treatmentType,
                            onPress: () => resolve(c),
                        })),
                        { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
                    ]
                );
            });
        };

        const targetCase = await pickCase();
        if (!targetCase) return;

        try {
            const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
            if (!result.canceled && result.assets[0]) {
                setUploading(true);
                const asset = result.assets[0];
                await documentService.uploadDocument(targetCase.id, { uri: asset.uri, name: asset.name, type: asset.mimeType ?? 'application/octet-stream', size: asset.size });
                queryClient.invalidateQueries({ queryKey: ['documents'] });
            }
        } catch {
            Alert.alert('Upload Failed', 'Could not upload document. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const getStatusColor = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'approved') return theme.colors.tertiary;
        if (s === 'pending' || s === 'uploaded') return '#F59E0B';
        if (s === 'rejected' || s === 'expired') return theme.colors.error;
        return theme.colors.primary;
    };

    const getFileIcon = (type?: string, name?: string) => {
        const t = (type || name || '').toLowerCase();
        if (t.includes('pdf')) return { icon: 'file-pdf-box', color: '#F40F02' };
        if (t.includes('image') || t.includes('jpg') || t.includes('png')) return { icon: 'file-image', color: '#0B97D3' };
        if (t.includes('word') || t.includes('doc')) return { icon: 'file-word', color: '#2B579A' };
        return { icon: 'file-document', color: '#607D8B' };
    };

    const renderItem = ({ item }: { item: Document }) => {
        const { icon, color } = getFileIcon(item.type, item.name);
        return (
            <Surface style={styles.documentCard} elevation={1}>
                <View style={styles.documentIcon}>
                    <List.Icon icon={icon} color={color} />
                </View>
                <View style={{ flex: 1, paddingHorizontal: 12, justifyContent: 'center' }}>
                    <Text variant="titleSmall" style={{ fontWeight: 'bold' }} numberOfLines={1}>{item.name}</Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.outline }}>
                        {new Date(item.createdAt || item.requestedAt || Date.now()).toLocaleDateString()}
                        {item.category ? ` • ${item.category}` : ''}
                    </Text>
                </View>
                <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '22' }]}>
                        <Text style={{ color: getStatusColor(item.status), fontSize: 10, fontWeight: 'bold' }}>
                            {item.status.toUpperCase()}
                        </Text>
                    </View>
                    {item.url ? (
                        <IconButton
                            icon="open-in-new"
                            size={18}
                            style={{ margin: 0, marginTop: 2 }}
                            onPress={() => Linking.openURL(item.url!)}
                        />
                    ) : (
                        <IconButton
                            icon="dots-vertical"
                            size={18}
                            style={{ margin: 0, marginTop: 2 }}
                            onPress={() => Alert.alert('Document Actions', 'Download and share features coming soon.')}
                        />
                    )}
                </View>
            </Surface>
        );
    };

    return (
        <ScreenWrapper style={{ padding: 0 }}>
            {/* Header */}
            <Surface style={styles.headerContainer} elevation={4}>
                <LinearGradient
                    colors={[theme.colors.primary, '#002E1A']}
                    style={styles.headerGradient}
                >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text variant="headlineMedium" style={styles.headerTitle}>My Documents</Text>
                        <IconButton icon="filter-variant" iconColor="white" mode="contained" containerColor="rgba(255,255,255,0.2)" size={20} />
                    </View>
                    <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
                        Securely manage your medical records and travel docs.
                    </Text>

                    {/* Quick Stats */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text variant="titleLarge" style={{ color: 'white', fontWeight: 'bold' }}>{documents?.length || 0}</Text>
                            <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.7)' }}>Total</Text>
                        </View>
                        <View style={[styles.statItem, { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.2)' }]}>
                            <Text variant="titleLarge" style={{ color: '#F59E0B', fontWeight: 'bold' }}>
                                {documents?.filter(d => d.status === 'PENDING' || d.status === 'UPLOADED').length || 0}
                            </Text>
                            <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.7)' }}>Pending</Text>
                        </View>
                        <View style={[styles.statItem, { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.2)' }]}>
                            <Text variant="titleLarge" style={{ color: '#4ADE80', fontWeight: 'bold' }}>
                                {documents?.filter(d => d.status === 'APPROVED').length || 0}
                            </Text>
                            <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.7)' }}>Approved</Text>
                        </View>
                    </View>
                </LinearGradient>
            </Surface>

            {/* Progress Bar for Uploads */}
            {uploading && <ProgressBar indeterminate color={theme.colors.tertiary} style={{ height: 4 }} />}

            {documentsError ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <Text style={{ color: '#666', marginBottom: 16, textAlign: 'center' }}>Failed to load documents</Text>
                    <TouchableOpacity onPress={() => refetchDocuments()} style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
            <FlatList
                data={documents}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={renderItem}
                ListHeaderComponent={() => <Text variant="titleMedium" style={styles.sectionTitle}>Recent Files</Text>}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <IconButton icon="file-document-outline" size={48} iconColor={theme.colors.outline} />
                        <Text style={{ color: theme.colors.outline }}>No documents found</Text>
                    </View>
                }
            />

            )}

            <FAB
                icon="plus"
                style={[styles.fab, { backgroundColor: theme.colors.tertiary }]}
                color="white"
                onPress={handleUpload}
                label="Upload New"
                loading={uploading}
            />
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        backgroundColor: 'white',
        zIndex: 1,
    },
    headerGradient: {
        padding: 24,
        paddingTop: 48,
        paddingBottom: 24,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    headerTitle: {
        color: 'white',
        fontWeight: 'bold',
    },
    statsRow: {
        flexDirection: 'row',
        marginTop: 24,
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 12,
        padding: 12,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
        padding: 16,
        paddingBottom: 100,
    },
    sectionTitle: {
        marginBottom: 12,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    documentCard: {
        flexDirection: 'row',
        padding: 12,
        marginBottom: 12,
        backgroundColor: 'white',
        borderRadius: 16,
        alignItems: 'center',
    },
    documentIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#f5f5f5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    fab: {
        position: 'absolute',
        margin: 20,
        right: 0,
        bottom: 0,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 48,
    }
});
