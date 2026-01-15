/**
 * Patient App - Legal Document Detail
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { complianceService } from '@services/api/compliance';
import { Ionicons } from '@expo/vector-icons';

export default function DocumentDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ['compliance-document', id],
        queryFn: () => complianceService.getDocument(id!),
    });

    const signMutation = useMutation({
        mutationFn: () => complianceService.signDocument(id!),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['compliance-documents'] });
            queryClient.invalidateQueries({ queryKey: ['compliance-document', id] });
            Alert.alert('Consent Recorded', 'You have successfully signed this document.', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        },
    });

    if (isLoading || !data?.document) {
        return (
            <View style={styles.center}>
                <Text>Loading document...</Text>
            </View>
        );
    }

    const { document } = data;

    return (
        <View style={styles.container}>
            <ScrollView style={styles.content}>
                <Text style={styles.title}>{document.title}</Text>
                <View style={styles.metaRow}>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{document.type}</Text>
                    </View>
                    <Text style={styles.version}>Version {document.version}</Text>
                </View>

                <View style={styles.paper}>
                    <Text style={styles.bodyText}>
                        {document.content}
                    </Text>
                </View>

                {document.signedAt && (
                    <View style={styles.signedInfo}>
                        <Ionicons name="checkmark-circle" size={20} color="#059669" />
                        <Text style={styles.signedText}>
                            Digitally signed on {new Date(document.signedAt).toLocaleString()}
                        </Text>
                    </View>
                )}
            </ScrollView>

            <View style={styles.footer}>
                {document.signedAt ? (
                    <TouchableOpacity style={[styles.button, styles.disabledButton]} disabled>
                        <Ionicons name="lock-closed" size={18} color="#9ca3af" style={{ marginRight: 8 }} />
                        <Text style={styles.disabledButtonText}>Signed & Recorded</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => signMutation.mutate()}
                        disabled={signMutation.isPending}
                    >
                        <Text style={styles.buttonText}>
                            {signMutation.isPending ? 'Signing...' : 'I Understand & Agree'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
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
    content: {
        padding: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 24,
    },
    badge: {
        backgroundColor: '#eff6ff',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    badgeText: {
        color: '#007AFF',
        fontSize: 12,
        fontWeight: '700',
    },
    version: {
        fontSize: 12,
        color: '#666',
    },
    paper: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#eee',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
        marginBottom: 24,
    },
    bodyText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
    },
    signedInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#ecfdf5',
        padding: 12,
        borderRadius: 8,
        marginBottom: 24,
    },
    signedText: {
        color: '#059669',
        fontWeight: '600',
        fontSize: 14,
    },
    footer: {
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    button: {
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    disabledButton: {
        backgroundColor: '#f3f4f6',
    },
    disabledButtonText: {
        color: '#9ca3af',
        fontSize: 16,
        fontWeight: '700',
    },
});
