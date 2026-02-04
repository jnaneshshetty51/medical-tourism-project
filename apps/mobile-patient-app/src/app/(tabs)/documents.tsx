import { View, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, List, FAB, useTheme, Chip, Button, ProgressBar, Surface, IconButton } from 'react-native-paper';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { documentService } from '../../services/documentService';
import { useQuery } from '@tanstack/react-query';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

export default function DocumentsScreen() {
    const theme = useTheme();
    // Mock case ID for now - in real app, might need to select case or show all
    const caseId = '1';
    const [uploading, setUploading] = useState(false);

    const { data: documents, refetch } = useQuery({
        queryKey: ['documents', caseId],
        queryFn: () => documentService.getDocuments(caseId),
    });

    const handleUpload = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({});
            if (!result.canceled) {
                setUploading(true);
                // Simulate upload
                await new Promise(resolve => setTimeout(resolve, 2000));
                await documentService.uploadDocument(caseId, result.assets[0]);
                refetch();
            }
        } catch (err) {
            console.log('Upload error', err);
        } finally {
            setUploading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return theme.colors.success;
            case 'Pending': return theme.colors.warning;
            case 'Rejected': return theme.colors.error;
            default: return theme.colors.primary;
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <Surface style={styles.documentCard} elevation={1}>
            <View style={styles.documentIcon}>
                <List.Icon icon={item.type === 'PDF' ? 'file-pdf-box' : 'file-image'} color={item.type === 'PDF' ? '#F40F02' : '#0B97D3'} />
            </View>
            <View style={{ flex: 1, paddingHorizontal: 12, justifyContent: 'center' }}>
                <Text variant="titleSmall" style={{ fontWeight: 'bold' }} numberOfLines={1}>{item.name}</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.outline }}>
                    {new Date(item.requestedAt).toLocaleDateString()} • 2.4 MB
                </Text>
            </View>
            <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={{ color: getStatusColor(item.status), fontSize: 10, fontWeight: 'bold' }}>{item.status.toUpperCase()}</Text>
                </View>
                <IconButton
                    icon="dots-vertical"
                    size={20}
                    style={{ margin: 0, marginTop: 4 }}
                    onPress={() => Alert.alert('Options', 'Document actions coming soon.')}
                />
            </View>
        </Surface>
    );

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
                            <Text variant="titleLarge" style={{ color: theme.colors.warning, fontWeight: 'bold' }}>
                                {documents?.filter(d => d.status === 'Pending').length || 0}
                            </Text>
                            <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.7)' }}>Pending</Text>
                        </View>
                        <View style={[styles.statItem, { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.2)' }]}>
                            <Text variant="titleLarge" style={{ color: theme.colors.success, fontWeight: 'bold' }}>
                                {documents?.filter(d => d.status === 'Approved').length || 0}
                            </Text>
                            <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.7)' }}>Approved</Text>
                        </View>
                    </View>
                </LinearGradient>
            </Surface>

            {/* Progress Bar for Uploads */}
            {uploading && <ProgressBar indeterminate color={theme.colors.tertiary} style={{ height: 4 }} />}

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
