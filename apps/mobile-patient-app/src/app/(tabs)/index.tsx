import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Text, Card, Button, Avatar, ProgressBar, useTheme, IconButton, Surface } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { useAuthStore } from '../../store/authStore';
import { useQuery } from '@tanstack/react-query';
import { caseService } from '../../services/caseService';

export default function HomeDashboard() {
    const router = useRouter();
    const theme = useTheme();
    const { user, clearAuth } = useAuthStore();

    const { data: cases, isLoading: isLoadingCases } = useQuery({
        queryKey: ['cases'],
        queryFn: caseService.getCases,
    });

    const activeCase = cases?.[0] ?? null;

    const handleLogout = async () => {
        await clearAuth();
        router.replace('/(auth)/login');
    };

    return (
        <ScreenWrapper>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text variant="titleMedium" style={{ color: theme.colors.outline, marginBottom: 4 }}>Welcome back,</Text>
                        <Text variant="headlineMedium" style={{ fontWeight: 'bold', color: theme.colors.onSurface }}>
                            {user?.name || 'Patient'}
                        </Text>
                    </View>
                    <IconButton
                        icon="logout"
                        mode="contained-tonal"
                        iconColor={theme.colors.error}
                        containerColor={theme.colors.surfaceVariant}
                        onPress={handleLogout}
                    />
                </View>

                {/* Active Case Card (Hero) */}
                <View style={styles.heroContainer}>
                    <LinearGradient
                        colors={[theme.colors.primary, '#002E1A']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.heroGradient}
                    >
                        {isLoadingCases ? (
                            <ActivityIndicator color="white" size="large" style={{ paddingVertical: 32 }} />
                        ) : activeCase ? (
                            <>
                                <View style={styles.rowBetween}>
                                    <Text variant="titleMedium" style={{ color: 'rgba(255,255,255,0.9)' }}>Active Case</Text>
                                    <Surface style={[styles.statusBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]} elevation={0}>
                                        <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>{(activeCase.status ?? '').toUpperCase()}</Text>
                                    </Surface>
                                </View>

                                <Text variant="headlineSmall" style={styles.caseTitle}>{activeCase.treatmentType}</Text>

                                <Surface style={styles.actionContainer} elevation={2}>
                                    <View style={styles.actionIcon}>
                                        <Avatar.Icon size={36} icon="bell-ring-outline" style={{ backgroundColor: theme.colors.errorContainer }} color={theme.colors.error} />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 16 }}>
                                        <Text variant="labelSmall" style={{ color: theme.colors.outline }}>Status</Text>
                                        <Text variant="bodyLarge" style={{ fontWeight: 'bold', color: theme.colors.onSurface }}>{activeCase.status ?? 'Pending'}</Text>
                                    </View>
                                    <IconButton icon="chevron-right" onPress={() => router.push('/(tabs)/cases')} />
                                </Surface>
                            </>
                        ) : (
                            <>
                                <View style={styles.rowBetween}>
                                    <Text variant="titleMedium" style={{ color: 'rgba(255,255,255,0.9)' }}>Active Case</Text>
                                </View>
                                <Text variant="headlineSmall" style={styles.caseTitle}>No active cases</Text>
                                <Surface style={styles.actionContainer} elevation={2}>
                                    <View style={styles.actionIcon}>
                                        <Avatar.Icon size={36} icon="plus-circle-outline" style={{ backgroundColor: theme.colors.secondaryContainer }} color={theme.colors.primary} />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 16 }}>
                                        <Text variant="labelSmall" style={{ color: theme.colors.outline }}>Get Started</Text>
                                        <Text variant="bodyLarge" style={{ fontWeight: 'bold', color: theme.colors.onSurface }}>Create your first case</Text>
                                    </View>
                                    <IconButton icon="chevron-right" onPress={() => router.push('/(tabs)/cases/create')} />
                                </Surface>
                            </>
                        )}
                    </LinearGradient>
                </View>

                {/* Quick Actions */}
                <Text variant="titleLarge" style={styles.sectionTitle}>Quick Actions</Text>
                <View style={styles.grid}>
                    <TouchableOpacity style={[styles.gridItem, { backgroundColor: 'white', elevation: 2 }]} onPress={() => router.push('/(tabs)/cases/create')}>
                        <View style={[styles.gridIconContainer, { backgroundColor: '#E0F2F1' }]}>
                            <Avatar.Icon size={32} icon="plus" style={{ backgroundColor: 'transparent' }} color="#009688" />
                        </View>
                        <Text variant="labelMedium" style={styles.gridLabel}>New Case</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.gridItem, { backgroundColor: 'white', elevation: 2 }]} onPress={() => router.push('/(tabs)/documents')}>
                        <View style={[styles.gridIconContainer, { backgroundColor: '#FFF3E0' }]}>
                            <Avatar.Icon size={32} icon="file-document-outline" style={{ backgroundColor: 'transparent' }} color="#FF9800" />
                        </View>
                        <Text variant="labelMedium" style={styles.gridLabel}>Docs</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.gridItem, { backgroundColor: 'white', elevation: 2 }]} onPress={() => router.push('/(tabs)/payments')}>
                        <View style={[styles.gridIconContainer, { backgroundColor: '#ECEFF1' }]}>
                            <Avatar.Icon size={32} icon="credit-card-outline" style={{ backgroundColor: 'transparent' }} color="#607D8B" />
                        </View>
                        <Text variant="labelMedium" style={styles.gridLabel}>Payments</Text>
                    </TouchableOpacity>
                </View>

                {/* Recent Updates */}
                <Text variant="titleLarge" style={styles.sectionTitle}>Recent Updates</Text>

                <TouchableOpacity onPress={() => router.push('/(tabs)/cases')} activeOpacity={0.8}>
                    <Surface style={styles.updateCard} elevation={2}>
                        <View style={[styles.updateIcon, { backgroundColor: '#E3F2FD' }]}>
                            <Avatar.Icon size={28} icon="file-document-outline" style={{ backgroundColor: 'transparent' }} color="#1976D2" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={styles.rowBetween}>
                                <Text variant="titleSmall" style={{ fontWeight: 'bold', fontSize: 15 }}>Quote Received</Text>
                                <Text variant="labelSmall" style={{ color: '#999' }}>2h ago</Text>
                            </View>
                            <Text variant="bodySmall" style={{ color: '#666', marginTop: 2 }}>City Hospital sent a quote for your surgery.</Text>
                        </View>
                    </Surface>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/(tabs)/documents')} activeOpacity={0.8}>
                    <Surface style={styles.updateCard} elevation={2}>
                        <View style={[styles.updateIcon, { backgroundColor: '#E8F5E9' }]}>
                            <Avatar.Icon size={28} icon="check-circle-outline" style={{ backgroundColor: 'transparent' }} color="#388E3C" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={styles.rowBetween}>
                                <Text variant="titleSmall" style={{ fontWeight: 'bold', fontSize: 15 }}>Document Approved</Text>
                                <Text variant="labelSmall" style={{ color: '#999' }}>1d ago</Text>
                            </View>
                            <Text variant="bodySmall" style={{ color: '#666', marginTop: 2 }}>Your medical reports have been verified.</Text>
                        </View>
                    </Surface>
                </TouchableOpacity>

            </ScrollView>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    heroContainer: {
        borderRadius: 24,
        overflow: 'hidden',
        marginBottom: 32,
        elevation: 8,
        shadowColor: '#004e92',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
    },
    heroGradient: {
        padding: 24,
        paddingTop: 28,
        paddingBottom: 28,
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)'
    },
    caseTitle: {
        fontWeight: 'bold',
        color: 'white',
        marginTop: 16,
        marginBottom: 20,
        fontSize: 26,
    },
    progressBar: {
        height: 6,
        borderRadius: 4,
        marginTop: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    actionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        marginTop: 24,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#FFE5E5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionTitle: {
        fontWeight: '800',
        marginBottom: 16,
        color: '#1a1a1a',
        fontSize: 20,
    },
    grid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    gridItem: {
        width: '31%',
        aspectRatio: 0.85,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        paddingVertical: 20,
    },
    gridIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    gridLabel: {
        marginTop: 12,
        textAlign: 'center',
        fontWeight: '700',
        color: '#444',
        fontSize: 13,
    },
    updateCard: {
        marginBottom: 16,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    updateIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    }
});
