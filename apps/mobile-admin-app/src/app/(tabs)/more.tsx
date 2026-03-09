/**
 * Admin App - More Screen (Clean Minimal Redesign)
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { AdminRole } from '@/config/roles';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  error: '#ef4444', text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const getRoleLabel = (role: AdminRole) => role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

const getMenuSections = (role: AdminRole) => {
  const account = [
    { title: 'Profile', icon: 'person-circle-outline', route: '/(pages)/profile', color: C.primary },
    { title: 'Notifications', icon: 'notifications-outline', route: '/(pages)/notifications', color: '#f59e0b' },
    { title: 'Settings', icon: 'settings-outline', route: '/(pages)/settings', color: '#64748B' },
  ];

  const superAdminManage = [
    { title: 'Hospitals', icon: 'medical-outline', route: '/(pages)/hospitals', color: '#3b82f6' },
    { title: 'Partners', icon: 'business-outline', route: '/(pages)/partners/onboarding', color: '#8b5cf6' },
    { title: 'Finance Hub', icon: 'cash-outline', route: '/(tabs)/finance', color: '#10b981' },
    { title: 'Content', icon: 'document-text-outline', route: '/(pages)/content', color: '#f59e0b' },
    { title: 'Audit Logs', icon: 'document-lock-outline', route: '/(tabs)/audit', color: '#64748B' },
    { title: 'System Settings', icon: 'cog-outline', route: '/(pages)/settings/system', color: '#0F172A' },
  ];

  const opsItems = [
    { title: 'SLA Monitoring', icon: 'time-outline', route: '/(tabs)/sla', color: '#f59e0b' },
    { title: 'Hospitals', icon: 'stats-chart-outline', route: '/(pages)/hospitals', color: '#3b82f6' },
  ];
  const medItems = [
    { title: 'Compliance', icon: 'checkmark-circle-outline', route: '/(pages)/compliance/index', color: '#10b981' },
    { title: 'Case Eligibility', icon: 'medical-outline', route: '/(tabs)/eligibility', color: '#ef4444' },
  ];
  const finItems = [
    { title: 'Reports', icon: 'stats-chart-outline', route: '/(pages)/reports', color: '#10b981' },
    { title: 'Payments', icon: 'card-outline', route: '/(pages)/payments', color: '#6366f1' },
  ];
  const compItems = [
    { title: 'Consent Logs', icon: 'document-outline', route: '/(pages)/compliance/consents', color: '#10b981' },
    { title: 'Incidents', icon: 'warning-outline', route: '/(pages)/compliance/incidents', color: '#ef4444' },
  ];

  switch (role) {
    case AdminRole.SUPER_ADMIN:
      return [{ heading: 'Account', items: account }, { heading: 'Manage', items: superAdminManage }];
    case AdminRole.OPERATIONS_ADMIN:
      return [{ heading: 'Account', items: account }, { heading: 'Operations', items: opsItems }];
    case AdminRole.MEDICAL_ADMIN:
      return [{ heading: 'Account', items: account }, { heading: 'Medical', items: medItems }];
    case AdminRole.FINANCE_ADMIN:
      return [{ heading: 'Account', items: account }, { heading: 'Finance', items: finItems }];
    case AdminRole.COMPLIANCE_ADMIN:
      return [{ heading: 'Account', items: account }, { heading: 'Compliance', items: compItems }];
    default:
      return [{ heading: 'Account', items: account }];
  }
};

export default function MoreScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const role = user?.role || AdminRole.OPERATIONS_ADMIN;
  const sections = getMenuSections(role);
  const initials = (user?.name || 'A').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => { await logout(); router.replace('/(auth)/login'); },
      },
    ]);
  };

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Profile Card */}
      <View style={s.profileCard}>
        <View style={s.avatarCircle}>
          <Text style={s.avatarText}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.profileName}>{user?.name || 'Admin'}</Text>
          <Text style={s.profileEmail}>{user?.email}</Text>
          <View style={s.roleBadge}>
            <Text style={s.roleText}>{getRoleLabel(role)}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push('/(pages)/profile' as any)}>
          <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
      </View>

      {/* Menu sections */}
      {sections.map((sec, si) => (
        <View key={si} style={s.section}>
          <Text style={s.sectionHeading}>{sec.heading}</Text>
          <View style={s.menuCard}>
            {sec.items.map((item, ii) => (
              <TouchableOpacity
                key={ii}
                style={[s.menuRow, ii < sec.items.length - 1 && s.menuRowBorder]}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.7}
              >
                <View style={[s.menuIcon, { backgroundColor: item.color + '15' }]}>
                  <Ionicons name={item.icon as any} size={18} color={item.color} />
                </View>
                <Text style={s.menuLabel}>{item.title}</Text>
                <Ionicons name="chevron-forward" size={16} color={C.text3} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Logout */}
      <View style={s.section}>
        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={20} color={C.error} />
          <Text style={s.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: C.primary, margin: 20, borderRadius: 20, padding: 20,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8,
  },
  avatarCircle: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  profileName: { color: '#FFF', fontSize: 18, fontWeight: '700', marginBottom: 2 },
  profileEmail: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 8 },
  roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  roleText: { color: '#FFF', fontSize: 11, fontWeight: '600' },

  section: { paddingHorizontal: 20, marginBottom: 8 },
  sectionHeading: { fontSize: 12, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  menuCard: {
    backgroundColor: C.white, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 14 },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  menuIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: C.text1 },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.white, borderRadius: 16, padding: 16, gap: 10,
    borderWidth: 1.5, borderColor: C.error + '40',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: C.error },
});
