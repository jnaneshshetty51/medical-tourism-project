/**
 * Patient App - Dashboard Screen
 */

import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';

// Components
import DashboardHeader from '@components/dashboard/DashboardHeader';
import CaseTimeline from '@components/dashboard/CaseTimeline';
import ActionWidget from '@components/dashboard/ActionWidget';
import CaseManagerWidget from '@components/dashboard/CaseManagerWidget';
import HospitalWidget from '@components/dashboard/HospitalWidget';
import NotificationWidget from '@components/dashboard/NotificationWidget';
import { useTheme } from '@contexts/ThemeContext';
import { theme as Theme } from '@theme';

// Services
import { dashboardService } from '@services/api/dashboard';
import { notificationsService } from '@services/api/notifications';
import { messagesService } from '@services/api/messages';
import { casesService } from '@services/api/cases';
import { useDashboardRealtime } from '@hooks/useDashboardRealtime';
import { widgetManager } from '@services/widgetManager';
import WidgetSettingsModal from '@components/dashboard/WidgetSettingsModal';
import { useOfflineMode } from '@hooks/useOfflineMode';

export default function PatientDashboard() {
  // Enable real-time updates
  const { isConnected } = useDashboardRealtime();
  // Enable offline mode
  const { isOffline, queueLength } = useOfflineMode();
  // Theme support
  const { theme } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = React.useState(false);
  const [widgetSettingsVisible, setWidgetSettingsVisible] = React.useState(false);
  const [visibleWidgets, setVisibleWidgets] = React.useState<string[]>([]);


  // Fetch dashboard data
  const { data: dashboardData, isLoading: isLoadingDashboard, error: dashboardError } = useQuery({
    queryKey: ['patient-dashboard'],
    queryFn: () => dashboardService.getDashboard(),
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Poll every 60 seconds when app is active
    refetchIntervalInBackground: false, // Don't poll in background
  });

  // Fetch next actions
  const { data: nextActionsData } = useQuery({
    queryKey: ['patient-next-actions'],
    queryFn: () => dashboardService.getNextActions(),
    staleTime: 60000, // 1 minute
  });

  // Fetch notifications
  const { data: notificationsData } = useQuery({
    queryKey: ['patient-notifications'],
    queryFn: () => notificationsService.getAll({ read: undefined }),
    staleTime: 30000,
  });

  // Fetch messages for unread count
  const { data: messagesData } = useQuery({
    queryKey: ['patient-messages'],
    queryFn: () => messagesService.getConversations(),
    staleTime: 30000,
  });

  // Calculate stats from API data
  const stats = React.useMemo(() => {
    if (!dashboardData) {
      return {
        activeCases: 0,
        pendingQuotes: 0,
        unreadMessages: 0,
        upcomingAppointments: 0,
      };
    }

    const unreadMessagesCount = messagesData?.conversations?.reduce((sum: number, conv: any) => {
      return sum + (conv.unreadCount || 0);
    }, 0) || 0;

    return {
      activeCases: dashboardData.stats.activeCases,
      pendingQuotes: dashboardData.stats.quotesReceived,
      upcomingAppointments: dashboardData.upcomingAppointments?.length || 0,
      unreadMessages: unreadMessagesCount,
    };
  }, [dashboardData, messagesData]);

  // Update widget data when dashboard loads
  React.useEffect(() => {
    const updateWidget = async () => {
      try {
        const { widgetService } = await import('@services/widgetService');
        await widgetService.updateWidgetData({
          casesCount: dashboardData?.recentCases?.length || 0,
          upcomingAppointments: dashboardData?.upcomingAppointments?.length || 0,
          unreadMessages: stats.unreadMessages,
          unreadNotifications: notificationsData?.unreadCount || 0,
          nextAppointment: dashboardData?.upcomingAppointments?.[0] ? {
            date: dashboardData.upcomingAppointments[0].date,
            time: new Date(dashboardData.upcomingAppointments[0].date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: dashboardData.upcomingAppointments[0].type || 'Appointment',
          } : undefined,
        });
      } catch (error) {
        console.error('Error updating widget data:', error);
      }
    };
    if (dashboardData) {
      updateWidget();
    }
  }, [dashboardData, messagesData, notificationsData, stats]);

  // Fetch case detail for most recent case (for case manager and hospital widgets)
  const mostRecentCaseId = dashboardData?.recentCases?.[0]?.id;
  const { data: caseDetailData } = useQuery({
    queryKey: ['patient-case-detail', mostRecentCaseId],
    queryFn: () => casesService.getById(mostRecentCaseId!),
    enabled: !!mostRecentCaseId,
    staleTime: 60000, // 1 minute
  });

  // Load widget preferences and render widgets in order
  const [widgetOrder, setWidgetOrder] = React.useState<string[]>([]);
  const [widgetConfigs, setWidgetConfigs] = React.useState<Record<string, { size?: string; settings?: any }>>({});

  React.useEffect(() => {
    const loadWidgetPreferences = async () => {
      try {
        const preferences = await widgetManager.getPreferences();
        const orderedWidgets = preferences.widgets
          .filter((w) => w.visible)
          .sort((a, b) => a.order - b.order)
          .map((w) => w.id);
        setVisibleWidgets(orderedWidgets);
        setWidgetOrder(orderedWidgets);

        // Store widget configs for size and settings
        const configs: Record<string, { size?: string; settings?: any }> = {};
        preferences.widgets.forEach((w) => {
          configs[w.id] = { size: w.size, settings: w.settings };
        });
        setWidgetConfigs(configs);
      } catch (error) {
        console.error('Error loading widget preferences:', error);
        // Fallback to default order
        const defaultOrder = ['stats', 'quickActions', 'caseTimeline', 'nextAction', 'caseManager', 'hospital', 'notifications'];
        setVisibleWidgets(defaultOrder);
        setWidgetOrder(defaultOrder);
      }
    };
    loadWidgetPreferences();
  }, [widgetSettingsVisible]);

  // Render widgets in order
  const renderWidget = (widgetId: string) => {
    switch (widgetId) {
      case 'stats':
        return visibleWidgets.includes('stats') ? (
          <View key="stats" style={styles.statsContainer}>
            <TouchableOpacity
              style={styles.statCard}
              onPress={() => router.push('/(tabs)/journey/case')}
            >
              <View style={[styles.statIcon, { backgroundColor: Theme.colors.primary.subtle }]}>
                <Ionicons name="folder" size={20} color={Theme.colors.primary} />
              </View>
              <Text style={styles.statValue}>{stats.activeCases}</Text>
              <Text style={styles.statLabel}>Active Cases</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.statCard}
              onPress={() => {
                const firstCaseId = dashboardData?.recentCases?.[0]?.id;
                if (firstCaseId) {
                  router.push({ pathname: '/(tabs)/journey/case/[id]/quotes', params: { id: firstCaseId } });
                } else {
                  router.push('/(tabs)/journey/case');
                }
              }}
            >
              <View style={[styles.statIcon, { backgroundColor: Theme.colors.secondary.subtle }]}>
                <Ionicons name="document-text" size={20} color={Theme.colors.secondary} />
              </View>
              <Text style={styles.statValue}>{stats.pendingQuotes}</Text>
              <Text style={styles.statLabel}>Pending Quotes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.statCard}
              onPress={() => {
                const firstCaseId = dashboardData?.recentCases?.[0]?.id;
                if (firstCaseId) {
                  router.push({ pathname: '/(tabs)/journey/case/[id]/appointments', params: { id: firstCaseId } });
                } else {
                  router.push('/(tabs)/journey/case');
                }
              }}
            >
              <View style={[styles.statIcon, { backgroundColor: Theme.colors.tertiary + '15' }]}>
                <Ionicons name="calendar" size={20} color={Theme.colors.tertiary} />
              </View>
              <Text style={styles.statValue}>{stats.upcomingAppointments}</Text>
              <Text style={styles.statLabel}>Appointments</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.statCard}
              onPress={() => router.push('/(tabs)/help/messages')}
            >
              <View style={[styles.statIcon, { backgroundColor: Theme.colors.status.info + '15' }]}>
                <Ionicons name="chatbubbles" size={20} color={Theme.colors.status.info} />
              </View>
              <Text style={styles.statValue}>{stats.unreadMessages}</Text>
              <Text style={styles.statLabel}>Messages</Text>
            </TouchableOpacity>
          </View>
        ) : null;
      case 'quickActions':
        return (
          <View key="quickActions" style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(tabs)/cases/new')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: Theme.colors.primary.subtle }]}>
                <Ionicons name="add-circle" size={24} color={Theme.colors.primary} />
              </View>
              <Text style={styles.quickActionText}>New Case</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(tabs)/appointments/new')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: Theme.colors.secondary.subtle }]}>
                <Ionicons name="calendar" size={24} color={Theme.colors.secondary} />
              </View>
              <Text style={styles.quickActionText}>Book Appointment</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/(tabs)/treatments')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: Theme.colors.tertiary + '15' }]}>
                <Ionicons name="medical" size={24} color={Theme.colors.tertiary} />
              </View>
              <Text style={styles.quickActionText}>Browse Treatments</Text>
            </TouchableOpacity>
          </View>
        );
      case 'caseTimeline':
        return <CaseTimeline key="caseTimeline" currentStatus={currentStatus} />;
      case 'nextAction':
        return nextAction ? (
          <ActionWidget
            key="nextAction"
            title={nextAction.title}
            description={nextAction.description}
            actionLabel={nextAction.actionLabel}
            type={nextAction.type}
            onPress={() => {
              if (nextAction.link) {
                router.push(nextAction.link as any);
              }
            }}
          />
        ) : null;
      case 'caseManager':
        return caseManagerInfo ? (
          <CaseManagerWidget
            key="caseManager"
            name={caseManagerInfo.name}
            role={caseManagerInfo.role}
            phone={caseManagerInfo.phone}
            email={caseManagerInfo.email}
            imageUrl={caseManagerInfo.imageUrl}
          />
        ) : null;
      case 'hospital':
        return hospitalInfo ? (
          <HospitalWidget
            key="hospital"
            caseId={hospitalInfo.caseId}
            hospitalName={hospitalInfo.hospitalName}
            location={hospitalInfo.location}
            doctorName={hospitalInfo.doctorName}
            specialty={hospitalInfo.specialty}
            rating={hospitalInfo.rating}
            hospitalImage={hospitalInfo.hospitalImage}
          />
        ) : null;
      case 'notifications':
        return notifications.length > 0 ? (
          <NotificationWidget key="notifications" notifications={notifications} />
        ) : null;
      default:
        return null;
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['patient-dashboard'] }),
        queryClient.refetchQueries({ queryKey: ['patient-next-actions'] }),
        queryClient.refetchQueries({ queryKey: ['patient-notifications'] }),
        queryClient.refetchQueries({ queryKey: ['patient-messages'] }),
      ]);
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
    } finally {
      setRefreshing(false);
    }
  }, [queryClient]);


  // Get current status from most recent case
  const currentStatus = React.useMemo(() => {
    if (!dashboardData?.recentCases?.[0]) return 'No Active Cases';
    const status = dashboardData.recentCases[0].status;
    // Map status to readable format
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }, [dashboardData]);

  // Get next action (first priority action)
  const nextAction = React.useMemo(() => {
    if (nextActionsData?.actions?.[0]) {
      const action = nextActionsData.actions[0];
      return {
        title: action.title,
        description: action.description,
        actionLabel: action.actionLabel,
        type: action.type === 'normal' ? 'info' : action.type,
        link: action.link,
      };
    }
    // Fallback if no actions
    return {
      title: 'No Pending Actions',
      description: 'You\'re all caught up! Check back later for updates.',
      actionLabel: 'View Cases',
      type: 'info' as const,
      link: '/(tabs)/journey/case',
    };
  }, [nextActionsData]);

  // Format notifications for widget (respect widget settings)
  const notifications = React.useMemo(() => {
    if (!notificationsData?.notifications) return [];
    const maxItems = widgetConfigs.notifications?.settings?.maxItems || 5;
    return notificationsData.notifications.slice(0, maxItems).map((notif) => ({
      id: notif.id,
      title: notif.title,
      message: notif.message,
      time: formatTimeAgo(notif.createdAt),
      isRead: notif.read,
    }));
  }, [notificationsData, widgetConfigs]);

  // Extract case manager info from case detail
  const caseManagerInfo = React.useMemo(() => {
    if (!caseDetailData?.case?.assignedTo) {
      return null;
    }
    const assignedTo = caseDetailData.case.assignedTo;
    return {
      name: assignedTo.name || 'Case Manager',
      role: assignedTo.role || 'ADMIN',
      phone: assignedTo.phone || '',
      email: assignedTo.email || '',
      imageUrl: assignedTo.photoUrl || undefined,
    };
  }, [caseDetailData]);

  // Extract hospital info from case detail
  const hospitalInfo = React.useMemo(() => {
    if (!caseDetailData?.case?.hospitalAssignments?.[0]?.hospital) {
      return null;
    }
    const hospital = caseDetailData.case.hospitalAssignments[0].hospital;
    const doctor = caseDetailData.case.caseAssignments?.[0]?.doctor;
    return {
      caseId: caseDetailData.case.id,
      hospitalName: hospital.name || 'Hospital',
      location: hospital.city || '',
      rating: hospital.rating || undefined,
      doctorName: doctor?.name || undefined,
      specialty: doctor?.specialization || undefined,
      hospitalImage: hospital.gallery?.[0] || undefined,
    };
  }, [caseDetailData]);

  // Loading state
  if (isLoadingDashboard && !dashboardData) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Stack.Screen options={{ headerShown: false }} />
        <DashboardHeader onSettingsPress={() => setWidgetSettingsVisible(true)} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Theme.colors.primary} />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (dashboardError) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <Stack.Screen options={{ headerShown: false }} />
        <DashboardHeader onSettingsPress={() => setWidgetSettingsVisible(true)} />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={Theme.colors.error} />
          <Text style={styles.errorText}>Failed to load dashboard</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Helper function to format time ago
  function formatTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <DashboardHeader onSettingsPress={() => setWidgetSettingsVisible(true)} />
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline" size={16} color="#fff" />
          <Text style={styles.offlineText}>
            Offline Mode - {queueLength} action{queueLength !== 1 ? 's' : ''} queued
          </Text>
        </View>
      )}

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Theme.colors.primary}
            colors={[Theme.colors.primary]}
          />
        }
      >
        {/* Render widgets in user-defined order */}
        {widgetOrder.map((widgetId) => renderWidget(widgetId))}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <WidgetSettingsModal
        visible={widgetSettingsVisible}
        onClose={() => setWidgetSettingsVisible(false)}
        onSave={() => {
          // Widgets will reload automatically via useEffect
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: Theme.colors.elevation.level2,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: Theme.colors.text.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Theme.colors.text.secondary,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: Theme.colors.elevation.level2,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Theme.colors.text.primary,
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Theme.colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: Theme.colors.error,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: Theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9500',
    padding: 8,
    gap: 8,
  },
  offlineText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});

