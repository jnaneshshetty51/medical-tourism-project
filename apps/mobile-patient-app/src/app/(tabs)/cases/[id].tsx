import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, Avatar, List, Divider, useTheme, Chip, ActivityIndicator, FAB, Surface, IconButton } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { caseService } from '../../../services/caseService';
import { quoteService } from '../../../services/quoteService';
import { documentService } from '../../../services/documentService';
import { LinearGradient } from 'expo-linear-gradient';

export default function CaseDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const theme = useTheme();

    const { data: caseDetail, isLoading: isLoadingCase } = useQuery({
        queryKey: ['case', id],
        queryFn: () => caseService.getCaseById(id as string),
    });

    const { data: quotes } = useQuery({
        queryKey: ['quotes', id],
        queryFn: () => quoteService.getQuotes(id as string),
        enabled: !!caseDetail,
    });

    const { data: documents } = useQuery({
        queryKey: ['documents', id],
        queryFn: () => documentService.getDocuments(id as string),
        enabled: !!caseDetail,
    });

    if (isLoadingCase || !caseDetail) {
        return (
            <ScreenWrapper>
                <View style={styles.center}>
                    <ActivityIndicator size="large" />
                </View>
            </ScreenWrapper>
        );
    }

    // Helper for Status Color
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'active': return theme.colors.primary;
            case 'pending': return theme.colors.warning;
            case 'completed': return theme.colors.success;
            case 'rejected': return theme.colors.error;
            default: return theme.colors.outline;
        }
    };

    return (
        <ScreenWrapper style={{ padding: 0 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Expanded Header */}
                <Surface style={styles.headerContainer} elevation={0}>
                    <LinearGradient
                        colors={[theme.colors.primary, '#002E1A']}
                        style={styles.headerGradient}
                    >
                        <View style={styles.headerTop}>
                            <IconButton icon="arrow-left" mode="contained-tonal" iconColor={theme.colors.primary} containerColor="white" onPress={() => router.back()} size={20} />
                            <View style={[styles.statusChip, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 10 }}>{caseDetail.status.toUpperCase()}</Text>
                            </View>
                        </View>

                        <Text variant="headlineMedium" style={styles.headerTitle}>{caseDetail.treatmentType}</Text>
                        <Text variant="bodyMedium" style={{ color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>ID: #{id?.toString().slice(0, 8).toUpperCase()}</Text>

                        <View style={styles.coordinatorRow}>
                            <Avatar.Icon size={32} icon="account" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }} color="white" />
                            <View style={{ marginLeft: 12 }}>
                                <Text variant="labelSmall" style={{ color: 'rgba(255,255,255,0.6)' }}>Coordinator</Text>
                                <Text variant="labelLarge" style={{ color: 'white' }}>{caseDetail.coordinatorName || 'Assigned soon...'}</Text>
                            </View>
                        </View>
                    </LinearGradient>
                </Surface>

                <View style={styles.content}>
                    {/* Case Description */}
                    <Card style={styles.card} mode="elevated">
                        <Card.Content>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                <Avatar.Icon icon="text-box-outline" size={36} style={{ backgroundColor: theme.colors.secondaryContainer }} color={theme.colors.secondary} />
                                <Text variant="titleMedium" style={{ marginLeft: 12, fontWeight: 'bold' }}>Description</Text>
                            </View>
                            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, lineHeight: 22 }}>
                                {caseDetail.description}
                            </Text>
                        </Card.Content>
                    </Card>

                    {/* Timeline / Progress Placeholder */}
                    <Card style={styles.card} mode="elevated">
                        <Card.Content>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                <Avatar.Icon icon="timeline-clock-outline" size={36} style={{ backgroundColor: theme.colors.tertiaryContainer }} color={theme.colors.tertiary} />
                                <Text variant="titleMedium" style={{ marginLeft: 12, fontWeight: 'bold' }}>Timeline</Text>
                            </View>
                            {/* Visual Timeline Steps (Static for MVP) */}
                            <View style={styles.timelineItem}>
                                <View style={[styles.timelineDot, { backgroundColor: theme.colors.primary }]} />
                                <View style={{ flex: 1 }}>
                                    <Text variant="labelLarge" style={{ fontWeight: 'bold' }}>Request Submitted</Text>
                                    <Text variant="bodySmall" style={{ color: theme.colors.outline }}>Jan 15, 2026</Text>
                                </View>
                            </View>
                            <View style={styles.timelineConnector} />
                            <View style={styles.timelineItem}>
                                <View style={[styles.timelineDot, { backgroundColor: theme.colors.primary }]} />
                                <View style={{ flex: 1 }}>
                                    <Text variant="labelLarge" style={{ fontWeight: 'bold' }}>Medical Review</Text>
                                    <Text variant="bodySmall" style={{ color: theme.colors.outline }}>In Progress</Text>
                                </View>
                            </View>
                            <View style={styles.timelineConnector} />
                            <View style={styles.timelineItem}>
                                <View style={[styles.timelineDot, { backgroundColor: '#ddd' }]} />
                                <View style={{ flex: 1 }}>
                                    <Text variant="labelLarge" style={{ color: theme.colors.outline }}>Quotes Received</Text>
                                    <Text variant="bodySmall" style={{ color: theme.colors.outline }}>Pending</Text>
                                </View>
                            </View>
                        </Card.Content>
                    </Card>

                    {/* Quotes Section */}
                    <Text variant="titleMedium" style={styles.sectionTitle}>Hospital Quotes</Text>
                    {quotes && quotes.length > 0 ? quotes.map((quote) => (
                        <Card key={quote.id} style={styles.card} mode="elevated">
                            <View style={{ flexDirection: 'row' }}>
                                {/* Hospital Image Placeholder */}
                                <View style={{ width: 100, backgroundColor: '#eee', borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }} />
                                <View style={{ flex: 1, padding: 12 }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <View style={{ flex: 1 }}>
                                            <Text variant="titleSmall" style={{ fontWeight: 'bold' }}>{quote.hospitalName}</Text>
                                            <Text variant="bodySmall" style={{ color: theme.colors.outline }}>Bangalore, India</Text>
                                        </View>
                                        <Text variant="titleMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>{quote.price}</Text>
                                    </View>
                                    <Divider style={{ marginVertical: 8 }} />
                                    <Text variant="bodySmall" numberOfLines={2} style={{ color: '#666' }}>Includes: {quote.inclusions.join(', ')}</Text>
                                    <Button
                                        mode="contained-tonal"
                                        compact
                                        style={{ marginTop: 8, alignSelf: 'flex-start' }}
                                        onPress={() => Alert.alert('Coming Soon', 'Detailed quote breakdown will be available in the next update.')}
                                    >
                                        View Details
                                    </Button>
                                </View>
                            </View>
                        </Card>
                    )) : (
                        <Card style={styles.card}>
                            <Card.Content style={{ alignItems: 'center', padding: 24 }}>
                                <Avatar.Icon icon="timer-sand" size={48} style={{ backgroundColor: '#f0f0f0' }} color="#aaa" />
                                <Text variant="bodyMedium" style={{ marginTop: 12, color: '#888' }}>Waiting for hospitals to submit quotes...</Text>
                            </Card.Content>
                        </Card>
                    )}

                    {/* Documents Section */}
                    <Text variant="titleMedium" style={styles.sectionTitle}>Documents</Text>
                    <Card style={styles.card}>
                        {documents?.map((doc, index) => (
                            <View key={doc.id}>
                                <List.Item
                                    title={doc.name}
                                    description={doc.status}
                                    left={(props) => <List.Icon {...props} icon={doc.type === 'PDF' ? 'file-pdf-box' : 'file-image'} color={theme.colors.primary} />}
                                    right={(props) => <IconButton {...props} icon="eye" />}
                                />
                                {index < (documents.length - 1) && <Divider />}
                            </View>
                        ))}
                        <Button
                            mode="outlined"
                            style={{ margin: 16, marginTop: 8 }}
                            icon="upload"
                            onPress={() => router.push('/(tabs)/documents')}
                        >
                            Upload More
                        </Button>
                    </Card>
                </View>
            </ScrollView>

            {/* Floating Action Button for Support */}
            <FAB
                icon="message-text"
                label="Chat Support"
                style={[styles.fab, { backgroundColor: theme.colors.tertiary }]}
                color="white"
                onPress={() => router.push(`/(tabs)/cases/${id}/messages`)}
            />
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContainer: {
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        overflow: 'hidden',
        backgroundColor: 'white',
        elevation: 4,
    },
    headerGradient: {
        padding: 20,
        paddingTop: 48, // Status bar spacing
        paddingBottom: 32,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 8,
    },
    statusChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.25)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.4)'
    },
    headerTitle: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 28,
        letterSpacing: 0.5,
    },
    coordinatorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 32,
        backgroundColor: 'rgba(0,0,0,0.2)',
        padding: 16,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    content: {
        padding: 20,
        paddingTop: 28,
    },
    card: {
        marginBottom: 24,
        borderRadius: 20,
        backgroundColor: 'white',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#f0f0f0',
        elevation: 0, // Using flat border style for modern look
    },
    sectionTitle: {
        fontWeight: '700',
        marginBottom: 16,
        marginLeft: 8,
        color: '#1a1a1a',
        fontSize: 18,
    },
    fab: {
        position: 'absolute',
        margin: 24,
        right: 0,
        bottom: 0,
        borderRadius: 32,
        elevation: 6,
    },
    timelineItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        minHeight: 40,
    },
    timelineDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        marginRight: 16,
        marginTop: 4,
        marginLeft: 5,
        borderWidth: 2,
        borderColor: 'white',
        elevation: 2,
    },
    timelineConnector: {
        width: 2,
        height: 24,
        backgroundColor: '#e0e0e0',
        marginLeft: 11,
        marginVertical: -4,
        zIndex: -1,
    }
});
