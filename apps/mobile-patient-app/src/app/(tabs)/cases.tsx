import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text, useTheme, ActivityIndicator, Surface, IconButton, FAB } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { caseService } from '../../services/caseService';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';

export default function CasesScreen() {
    const router = useRouter();
    const theme = useTheme();

    const { data: cases, isLoading, error, refetch } = useQuery({
        queryKey: ['cases'],
        queryFn: caseService.getCases,
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active': return theme.colors.primary;
            case 'Pending': return theme.colors.warning;
            case 'Completed': return theme.colors.success;
            case 'Rejected': return theme.colors.error;
            default: return theme.colors.outline;
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity onPress={() => router.push(`/(tabs)/cases/${item.id}`)} activeOpacity={0.8}>
            <Surface style={styles.caseCard} elevation={2}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flexDirection: 'row', flex: 1 }}>
                        <Surface style={styles.iconBox} elevation={0}>
                            <Text style={{ fontSize: 24 }}>🏥</Text>
                        </Surface>
                        <View style={{ marginLeft: 16, flex: 1 }}>
                            <Text variant="titleMedium" style={{ fontWeight: 'bold', fontSize: 18 }}>{item.treatmentType}</Text>
                            <Text variant="bodySmall" style={{ color: theme.colors.outline, marginTop: 4 }}>
                                Created: {format(new Date(item.createdAt), 'MMM dd, yyyy')}
                            </Text>
                        </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                        <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>{item.status.toUpperCase()}</Text>
                    </View>
                </View>

                <Text variant="bodyMedium" numberOfLines={2} style={styles.description}>
                    {item.description}
                </Text>

                <View style={styles.divider} />

                <View style={styles.footerRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text variant="labelSmall" style={{ color: theme.colors.outline }}>Coordinator: </Text>
                        <Text variant="labelMedium" style={{ fontWeight: '600' }}>{item.coordinatorName || 'Assigning...'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>View Details</Text>
                        <IconButton icon="chevron-right" size={16} iconColor={theme.colors.primary} style={{ margin: 0 }} />
                    </View>
                </View>
            </Surface>
        </TouchableOpacity>
    );

    return (
        <ScreenWrapper style={{ padding: 0 }}>
            <Surface style={styles.headerContainer} elevation={4}>
                <LinearGradient
                    colors={[theme.colors.primary, '#002E1A']}
                    style={styles.headerGradient}
                >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View>
                            <Text variant="headlineMedium" style={styles.headerTitle}>My Cases</Text>
                            <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
                                Manage your treatments and consultations
                            </Text>
                        </View>
                        <IconButton icon="bell-outline" iconColor="white" containerColor="rgba(255,255,255,0.1)" size={24} />
                    </View>

                    {/* Active Cases Summary */}
                    <View style={styles.summaryRow}>
                        <View style={styles.summaryItem}>
                            <Text variant="displaySmall" style={{ fontWeight: 'bold', color: 'white' }}>{cases?.length || 0}</Text>
                            <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.7)' }}>Total Cases</Text>
                        </View>
                        <View style={styles.summaryDivider} />
                        <View style={styles.summaryItem}>
                            <Text variant="displaySmall" style={{ fontWeight: 'bold', color: theme.colors.secondaryContainer }}>
                                {cases?.filter((c: any) => c.status === 'Active').length || 0}
                            </Text>
                            <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.7)' }}>Active</Text>
                        </View>
                    </View>
                </LinearGradient>
            </Surface>

            {isLoading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : error ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <Text style={{ color: '#666', marginBottom: 16, textAlign: 'center' }}>Failed to load cases</Text>
                    <TouchableOpacity onPress={() => refetch()} style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={cases}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <IconButton icon="clipboard-text-outline" size={64} iconColor={theme.colors.outline} />
                            <Text variant="titleMedium" style={{ color: theme.colors.outline, marginTop: 16 }}>No cases found</Text>
                            <Text variant="bodyMedium" style={{ color: theme.colors.outline, marginTop: 4 }}>Create a new case to get started.</Text>
                        </View>
                    }
                />
            )}

            <FAB
                icon="plus"
                style={[styles.fab, { backgroundColor: theme.colors.tertiary }]}
                color="white"
                onPress={() => router.push('/(tabs)/cases/create')}
                label="New Case"
            />
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        backgroundColor: 'white',
        zIndex: 1,
    },
    headerGradient: {
        padding: 24,
        paddingTop: 48,
        paddingBottom: 32,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        overflow: 'hidden',
    },
    headerTitle: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 32,
    },
    summaryRow: {
        flexDirection: 'row',
        marginTop: 32,
        alignItems: 'center',
    },
    summaryItem: {
        marginRight: 32,
    },
    summaryDivider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        marginRight: 32,
    },
    listContent: {
        padding: 20,
        paddingTop: 32,
        paddingBottom: 100,
    },
    caseCard: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: '#f8f9fa',
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    description: {
        marginTop: 16,
        marginBottom: 16,
        color: '#555',
        lineHeight: 22,
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginBottom: 12,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    fab: {
        position: 'absolute',
        margin: 24,
        right: 0,
        bottom: 0,
        borderRadius: 16,
    },
});
