/**
 * Admin App - More Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { AdminRole } from '@/config/roles';
import { colors, spacing, typography, shadows } from '@/theme';

export default function MoreScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const role = user?.role || AdminRole.OPERATIONS_ADMIN;

  const getMenuItems = (role: AdminRole) => {
    const baseItems = [
      { title: 'Profile', icon: 'person', route: '/(pages)/profile' },
      { title: 'Notifications', icon: 'notifications', route: '/(pages)/notifications' },
      { title: 'Settings', icon: 'settings', route: '/(pages)/settings' },
    ];

    switch (role) {
      case AdminRole.SUPER_ADMIN:
        return [
          ...baseItems,
          { title: 'Hospitals', icon: 'medical', route: '/(pages)/hospitals' },
          { title: 'Partners', icon: 'business', route: '/(pages)/partners' },
          { title: 'Finance', icon: 'cash', route: '/(pages)/finance' },
          { title: 'Consultation', icon: 'videocam', route: '/(pages)/consultations' },
          { title: 'Content', icon: 'document-text', route: '/(pages)/content' },
          { title: 'System Settings', icon: 'cog', route: '/(pages)/settings/system' },
          { title: 'User Management', icon: 'people', route: '/(pages)/users' },
          { title: 'Audit Logs', icon: 'document-time', route: '/(pages)/audit' },
        ];
      case AdminRole.OPERATIONS_ADMIN:
        return [
          ...baseItems,
          { title: 'SLA Reports', icon: 'time', route: '/(pages)/sla/reports' },
          { title: 'Hospital Performance', icon: 'stats-chart', route: '/(pages)/hospitals/performance' },
        ];
      case AdminRole.MEDICAL_ADMIN:
        return [
          ...baseItems,
          { title: 'Compliance Reports', icon: 'checkmark-circle', route: '/(pages)/compliance/reports' },
          { title: 'Medical Guidelines', icon: 'medical', route: '/(pages)/guidelines' },
        ];
      case AdminRole.FINANCE_ADMIN:
        return [
          ...baseItems,
          { title: 'Financial Reports', icon: 'stats-chart', route: '/(pages)/finance/reports' },
          { title: 'Payment Methods', icon: 'card', route: '/(pages)/payments/methods' },
        ];
      case AdminRole.COMPLIANCE_ADMIN:
        return [
          ...baseItems,
          { title: 'Compliance Reports', icon: 'document', route: '/(pages)/compliance/reports' },
          { title: 'Incident Reports', icon: 'warning', route: '/(pages)/incidents/reports' },
        ];
      default:
        return baseItems;
    }
  };

  const menuItems = getMenuItems(role);

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color={colors.primary.DEFAULT} />
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user?.name || 'Admin'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <Text style={styles.userRole}>{role.replace('_', ' ')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.menu}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => router.push(item.route as any)}
          >
            <Ionicons name={item.icon as any} size={24} color={colors.primary.DEFAULT} />
            <Text style={styles.menuItemText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color={colors.status.error} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    backgroundColor: colors.background.secondary,
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary.DEFAULT + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  userRole: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textTransform: 'capitalize',
  },
  menu: {
    padding: spacing.m,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.s,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  menuItemText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginLeft: spacing.m,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.status.error + '20',
    borderRadius: 12,
    padding: spacing.m,
    margin: spacing.m,
    marginTop: spacing.xl,
  },
  logoutText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.error,
    marginLeft: spacing.s,
  },
});
