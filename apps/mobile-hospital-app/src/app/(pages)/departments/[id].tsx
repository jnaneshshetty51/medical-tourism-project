/**
 * Hospital App - Department Detail Page
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { departmentsService, DepartmentDetail, DepartmentDoctor, DepartmentCase } from '../../../services/api/departments';
import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { theme, spacing } from '../../../theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, ActivityIndicator, Avatar, Chip } from 'react-native-paper';

const { width } = Dimensions.get('window');

export default function DepartmentDetailPage() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const [refreshing, setRefreshing] = useState(false);

    const { data: department, isLoading, error, refetch } = useQuery<DepartmentDetail | null>({
        queryKey: ['department-detail', id],
        queryFn: () => departmentsService.getDepartmentById(id || ''),
        enabled: !!id,
    });

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
    }, [refetch]);

    if (isLoading && !refreshing) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (!department) {
        return (
            <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={48} color={theme.colors.error} />
                <Text style={styles.errorText}>Department not found</Text>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const maxChartValue = Math.max(...department.monthlyTrends.map(t => t.cases));

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return '#2196F3';
            case 'completed': return '#4CAF50';
            case 'pending': return '#FF9800';
            default: return '#999';
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen
                options={{
                    title: department.name,
                    headerStyle: { backgroundColor: department.color },
                    headerTintColor: '#fff',
                }}
            />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
                showsVerticalScrollIndicator={false}
            >
                {/* Header Section with Gradient */}
                <LinearGradient
                    colors={[department.color, department.color + 'CC']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.headerGradient}
                >
                    <View style={styles.headerContent}>
                        <View style={styles.headerIcon}>
                            <Ionicons name={department.icon as any} size={40} color="#fff" />
                        </View>
                        <Text style={styles.headerTitle}>{department.name}</Text>
                        <Text style={styles.headerSubtitle}>Head: {department.headOfDepartment}</Text>
                    </View>
                </LinearGradient>

                <View style={styles.mainContent}>
                    {/* Description */}
                    <Surface style={styles.descriptionCard} elevation={1}>
                        <Text style={styles.descriptionText}>{department.description}</Text>
                    </Surface>

                    {/* Stats Grid */}
                    <Text style={styles.sectionTitle}>Performance Overview</Text>
                    <View style={styles.statsGrid}>
                        <Surface style={styles.statCard} elevation={1}>
                            <View style={[styles.statIconBg, { backgroundColor: '#E3F2FD' }]}>
                                <Ionicons name="folder-open" size={20} color="#2196F3" />
                            </View>
                            <Text style={styles.statValue}>{department.stats.totalCases}</Text>
                            <Text style={styles.statLabel}>Total Cases</Text>
                        </Surface>
                        <Surface style={styles.statCard} elevation={1}>
                            <View style={[styles.statIconBg, { backgroundColor: '#E8F5E9' }]}>
                                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                            </View>
                            <Text style={styles.statValue}>{department.stats.successRate}%</Text>
                            <Text style={styles.statLabel}>Success Rate</Text>
                        </Surface>
                        <Surface style={styles.statCard} elevation={1}>
                            <View style={[styles.statIconBg, { backgroundColor: '#FFF3E0' }]}>
                                <Ionicons name="cash" size={20} color="#FF9800" />
                            </View>
                            <Text style={styles.statValue}>${(department.stats.totalRevenue / 1000).toFixed(0)}k</Text>
                            <Text style={styles.statLabel}>Revenue</Text>
                        </Surface>
                        <Surface style={styles.statCard} elevation={1}>
                            <View style={[styles.statIconBg, { backgroundColor: '#FCE4EC' }]}>
                                <Ionicons name="star" size={20} color="#E91E63" />
                            </View>
                            <Text style={styles.statValue}>{department.stats.patientSatisfaction}</Text>
                            <Text style={styles.statLabel}>Rating</Text>
                        </Surface>
                    </View>

                    {/* Case Status Breakdown */}
                    <Surface style={styles.caseBreakdownCard} elevation={1}>
                        <Text style={styles.cardTitle}>Case Status</Text>
                        <View style={styles.caseStatusRow}>
                            <View style={styles.caseStatusItem}>
                                <View style={[styles.caseStatusDot, { backgroundColor: '#2196F3' }]} />
                                <Text style={styles.caseStatusLabel}>Active</Text>
                                <Text style={styles.caseStatusValue}>{department.stats.activeCases}</Text>
                            </View>
                            <View style={styles.caseStatusItem}>
                                <View style={[styles.caseStatusDot, { backgroundColor: '#4CAF50' }]} />
                                <Text style={styles.caseStatusLabel}>Completed</Text>
                                <Text style={styles.caseStatusValue}>{department.stats.completedCases}</Text>
                            </View>
                            <View style={styles.caseStatusItem}>
                                <View style={[styles.caseStatusDot, { backgroundColor: '#FF9800' }]} />
                                <Text style={styles.caseStatusLabel}>Pending</Text>
                                <Text style={styles.caseStatusValue}>{department.stats.pendingCases}</Text>
                            </View>
                        </View>
                        <View style={styles.caseProgressBar}>
                            <View style={[styles.caseProgressSegment, { flex: department.stats.activeCases, backgroundColor: '#2196F3' }]} />
                            <View style={[styles.caseProgressSegment, { flex: department.stats.completedCases, backgroundColor: '#4CAF50' }]} />
                            <View style={[styles.caseProgressSegment, { flex: department.stats.pendingCases, backgroundColor: '#FF9800' }]} />
                        </View>
                    </Surface>

                    {/* Monthly Trends Chart */}
                    <Text style={styles.sectionTitle}>Monthly Trends</Text>
                    <Surface style={styles.chartCard} elevation={1}>
                        <View style={styles.chartContainer}>
                            {department.monthlyTrends.map((trend, index) => (
                                <View key={index} style={styles.chartColumn}>
                                    <Text style={styles.chartValue}>{trend.cases}</Text>
                                    <View style={styles.chartBarBg}>
                                        <View
                                            style={[
                                                styles.chartBarFill,
                                                {
                                                    height: `${(trend.cases / maxChartValue) * 100}%`,
                                                    backgroundColor: department.color,
                                                }
                                            ]}
                                        />
                                    </View>
                                    <Text style={styles.chartLabel}>{trend.month}</Text>
                                </View>
                            ))}
                        </View>
                    </Surface>

                    {/* Doctors Section */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Doctors ({department.doctors.length})</Text>
                        <TouchableOpacity onPress={() => router.push('/(pages)/doctors')}>
                            <Text style={styles.viewAllText}>View All</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.doctorsScroll} contentContainerStyle={styles.doctorsScrollContent}>
                        {department.doctors.map((doctor) => (
                            <Surface key={doctor.id} style={styles.doctorCard} elevation={1}>
                                <View style={styles.doctorAvatar}>
                                    <Avatar.Text
                                        size={48}
                                        label={doctor.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                        style={{ backgroundColor: department.color + '30' }}
                                        labelStyle={{ color: department.color, fontWeight: 'bold' }}
                                    />
                                    {doctor.isAvailable && <View style={styles.availableBadge} />}
                                </View>
                                <Text style={styles.doctorName} numberOfLines={1}>{doctor.name}</Text>
                                <Text style={styles.doctorSpec} numberOfLines={1}>{doctor.specialization}</Text>
                                <View style={styles.doctorRating}>
                                    <Ionicons name="star" size={12} color="#FFC107" />
                                    <Text style={styles.doctorRatingText}>{doctor.rating}</Text>
                                </View>
                                <Text style={styles.doctorPatients}>{doctor.patientsThisMonth} patients this month</Text>
                            </Surface>
                        ))}
                    </ScrollView>

                    {/* Recent Cases */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Cases</Text>
                        <TouchableOpacity onPress={() => router.push('/(tabs)/cases')}>
                            <Text style={styles.viewAllText}>View All</Text>
                        </TouchableOpacity>
                    </View>
                    {department.recentCases.map((caseItem) => (
                        <TouchableOpacity key={caseItem.id} onPress={() => router.push(`/(pages)/cases/${caseItem.id}`)}>
                            <Surface style={styles.caseCard} elevation={1}>
                                <View style={styles.caseHeader}>
                                    <Text style={styles.caseId}>#{caseItem.id}</Text>
                                    <View style={[styles.caseStatus, { backgroundColor: getStatusColor(caseItem.status) + '20' }]}>
                                        <Text style={[styles.caseStatusText, { color: getStatusColor(caseItem.status) }]}>
                                            {caseItem.status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>
                                <Text style={styles.casePatient}>{caseItem.patientName}</Text>
                                <View style={styles.caseInfoRow}>
                                    <Ionicons name="globe-outline" size={14} color="#666" />
                                    <Text style={styles.caseInfoText}>{caseItem.patientCountry}</Text>
                                    <View style={styles.caseDivider} />
                                    <Ionicons name="medical" size={14} color="#666" />
                                    <Text style={styles.caseInfoText}>{caseItem.treatmentType}</Text>
                                </View>
                                <View style={styles.caseFooter}>
                                    <View style={styles.caseDoctorInfo}>
                                        <Ionicons name="person" size={12} color={theme.colors.primary} />
                                        <Text style={styles.caseDoctorText}>{caseItem.assignedDoctor}</Text>
                                    </View>
                                    <Text style={styles.caseDate}>{caseItem.admissionDate}</Text>
                                </View>
                            </Surface>
                        </TouchableOpacity>
                    ))}

                    {/* Specialties */}
                    <Text style={styles.sectionTitle}>Specialties</Text>
                    <View style={styles.chipsContainer}>
                        {department.specialties.map((specialty, index) => (
                            <Chip
                                key={index}
                                style={[styles.chip, { backgroundColor: department.color + '15' }]}
                                textStyle={{ color: department.color, fontSize: 12 }}
                            >
                                {specialty}
                            </Chip>
                        ))}
                    </View>

                    {/* Facilities */}
                    <Text style={styles.sectionTitle}>Facilities</Text>
                    <Surface style={styles.facilitiesCard} elevation={1}>
                        {department.facilities.map((facility, index) => (
                            <View key={index} style={styles.facilityItem}>
                                <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                                <Text style={styles.facilityText}>{facility}</Text>
                            </View>
                        ))}
                    </Surface>

                    {/* Quick Actions */}
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.actionsRow}>
                        <TouchableOpacity style={[styles.actionButton, { backgroundColor: department.color }]} onPress={() => router.push('/(tabs)/cases')}>
                            <Ionicons name="add-circle" size={20} color="#fff" />
                            <Text style={styles.actionButtonText}>New Case</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#4CAF50' }]} onPress={() => router.push('/(pages)/doctors')}>
                            <Ionicons name="people" size={20} color="#fff" />
                            <Text style={styles.actionButtonText}>Manage Doctors</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    errorText: {
        fontSize: 18,
        color: '#666',
        marginTop: spacing.m,
        marginBottom: spacing.l,
    },
    backButton: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: spacing.l,
        paddingVertical: spacing.s,
        borderRadius: 8,
    },
    backButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
    scrollContent: {
        flexGrow: 1,
    },
    headerGradient: {
        paddingTop: 60,
        paddingBottom: spacing.xl,
        paddingHorizontal: spacing.l,
    },
    headerContent: {
        alignItems: 'center',
    },
    headerIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.m,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: '#fff',
        marginBottom: spacing.xs,
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
    },
    mainContent: {
        padding: spacing.l,
        marginTop: -20,
    },
    descriptionCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: spacing.m,
        marginBottom: spacing.l,
    },
    descriptionText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 22,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        marginBottom: spacing.m,
        marginTop: spacing.s,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.m,
        marginTop: spacing.s,
    },
    viewAllText: {
        color: theme.colors.primary,
        fontWeight: '600',
        fontSize: 14,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: spacing.l,
    },
    statCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: spacing.m,
        width: (width - spacing.l * 2 - spacing.s) / 2,
        marginBottom: spacing.s,
        alignItems: 'center',
    },
    statIconBg: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.s,
    },
    statValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#333',
    },
    statLabel: {
        fontSize: 12,
        color: '#999',
        marginTop: 2,
    },
    caseBreakdownCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: spacing.m,
        marginBottom: spacing.l,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: spacing.m,
    },
    caseStatusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.m,
    },
    caseStatusItem: {
        alignItems: 'center',
    },
    caseStatusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginBottom: 4,
    },
    caseStatusLabel: {
        fontSize: 12,
        color: '#666',
    },
    caseStatusValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
    },
    caseProgressBar: {
        flexDirection: 'row',
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
        backgroundColor: '#f0f0f0',
    },
    caseProgressSegment: {
        height: '100%',
    },
    chartCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: spacing.m,
        marginBottom: spacing.l,
    },
    chartContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 150,
    },
    chartColumn: {
        alignItems: 'center',
        flex: 1,
    },
    chartValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    chartBarBg: {
        width: 24,
        height: 100,
        backgroundColor: '#f0f0f0',
        borderRadius: 4,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    chartBarFill: {
        width: '100%',
        borderRadius: 4,
    },
    chartLabel: {
        marginTop: spacing.xs,
        fontSize: 11,
        color: '#999',
    },
    doctorsScroll: {
        marginHorizontal: -spacing.l,
        marginBottom: spacing.l,
    },
    doctorsScrollContent: {
        paddingHorizontal: spacing.l,
        gap: spacing.m,
    },
    doctorCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: spacing.m,
        width: 140,
        alignItems: 'center',
    },
    doctorAvatar: {
        position: 'relative',
        marginBottom: spacing.s,
    },
    availableBadge: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#4CAF50',
        borderWidth: 2,
        borderColor: '#fff',
    },
    doctorName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        textAlign: 'center',
    },
    doctorSpec: {
        fontSize: 11,
        color: '#666',
        textAlign: 'center',
        marginBottom: spacing.xs,
    },
    doctorRating: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    doctorRatingText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#333',
        marginLeft: 2,
    },
    doctorPatients: {
        fontSize: 10,
        color: '#999',
        textAlign: 'center',
    },
    caseCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: spacing.m,
        marginBottom: spacing.s,
    },
    caseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xs,
    },
    caseId: {
        fontSize: 12,
        color: '#999',
        fontWeight: '600',
    },
    caseStatus: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    caseStatusText: {
        fontSize: 10,
        fontWeight: '700',
    },
    casePatient: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: spacing.xs,
    },
    caseInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.s,
    },
    caseInfoText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 4,
    },
    caseDivider: {
        width: 1,
        height: 12,
        backgroundColor: '#ddd',
        marginHorizontal: spacing.s,
    },
    caseFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: spacing.s,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    caseDoctorInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    caseDoctorText: {
        fontSize: 12,
        color: theme.colors.primary,
        marginLeft: 4,
    },
    caseDate: {
        fontSize: 12,
        color: '#999',
    },
    chipsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.s,
        marginBottom: spacing.l,
    },
    chip: {
        marginBottom: 0,
    },
    facilitiesCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: spacing.m,
        marginBottom: spacing.l,
    },
    facilityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.s,
    },
    facilityText: {
        fontSize: 14,
        color: '#333',
        marginLeft: spacing.s,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: spacing.m,
        marginBottom: spacing.l,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.m,
        borderRadius: 12,
        gap: spacing.s,
    },
    actionButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
});
