/**
 * Patient App - Legal & Compliance Screen
 */

import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { complianceService } from '@services/api/compliance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import ConsentCard from '@components/compliance/ConsentCard';

export default function LegalScreen() {
    const queryClient = useQueryClient();
    const [refreshing, setRefreshing] = useState(false);

    const { data, isLoading } = useQuery({
        queryKey: ['compliance-documents'],
        queryFn: () => complianceService.getDocuments(),
    });

    const onRefresh = async () => {
        setRefreshing(true);
        await queryClient.refetchQueries({ queryKey: ['compliance-documents'] });
        setRefreshing(false);
    };

    if (isLoading) {
        return (
            <View style={styles.center}>
                <Text>Loading compliance data...</Text>
            </View>
        );
    }

    const pendingCount = data?.documents.filter(d => !d.signedAt).length || 0;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <Text style={styles.title}>Legal & Compliance</Text>
                    <Text style={styles.subtitle}>
                        You have {pendingCount} pending documents to sign.
                    </Text>
                </View>
                <Ionicons name="shield-checkmark-outline" size={48} color="#e5e5e5" />
            </View>

            <FlatList
                data={data?.documents || []}
                renderItem={({ item }) => (
                    <ConsentCard
                        id={item.id}
                        title={item.title}
                        type={item.type}
                        signedAt={item.signedAt}
                        required={item.required}
                    />
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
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
        backgroundColor: '#fff',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerText: {
        flex: 1,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
    },
    list: {
        padding: 16,
    },
});
