/**
 * Admin App - Profile Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0', error: '#ef4444',
};

const getRoleLabel = (role: string) =>
  role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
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

  const infoRows = [
    { icon: 'mail-outline' as const, label: 'Email', value: user?.email || '—' },
    { icon: 'shield-checkmark-outline' as const, label: 'Role', value: getRoleLabel(user?.role || '') },
    { icon: 'finger-print-outline' as const, label: 'User ID', value: user?.id ? `#${user.id.substring(0, 8)}...` : '—' },
  ];

  const permissions = user?.permissions;
  const permList = permissions ? Object.entries(permissions)
    .filter(([, v]) => v)
    .map(([k]) => k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())) : [];

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Avatar card */}
      <View style={s.avatarCard}>
        <View style={s.avatarCircle}>
          <Text style={s.avatarText}>{initials}</Text>
        </View>
        <Text style={s.name}>{user?.name || 'Admin'}</Text>
        <View style={s.roleBadge}>
          <Text style={s.roleText}>{getRoleLabel(user?.role || '')}</Text>
        </View>
      </View>

      {/* Info section */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Account Info</Text>
        <View style={s.card}>
          {infoRows.map((row, i) => (
            <View key={row.label} style={[s.infoRow, i < infoRows.length - 1 && s.rowBorder]}>
              <View style={s.infoIconWrap}>
                <Ionicons name={row.icon} size={18} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.infoLabel}>{row.label}</Text>
                <Text style={s.infoValue}>{row.value}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Permissions section */}
      {permList.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Permissions</Text>
          <View style={s.card}>
            <View style={s.permGrid}>
              {permList.map(p => (
                <View key={p} style={s.permChip}>
                  <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                  <Text style={s.permText}>{p}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={s.section}>
        <TouchableOpacity style={s.actionBtn} activeOpacity={0.8}
          onPress={() => Alert.alert('Change Password', 'Password change is managed via the web portal.')}>
          <Ionicons name="lock-closed-outline" size={20} color={C.primary} />
          <Text style={s.actionText}>Change Password</Text>
          <Ionicons name="chevron-forward" size={16} color={C.text3} />
        </TouchableOpacity>
      </View>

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
  avatarCard: {
    alignItems: 'center', backgroundColor: C.white, paddingVertical: 32,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  avatarText: { color: '#FFF', fontSize: 28, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '700', color: C.text1, marginBottom: 8 },
  roleBadge: { backgroundColor: C.primary + '15', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 5 },
  roleText: { fontSize: 13, fontWeight: '600', color: C.primary },

  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginLeft: 4 },
  card: {
    backgroundColor: C.white, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  infoIconWrap: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.primary + '12', justifyContent: 'center', alignItems: 'center' },
  infoLabel: { fontSize: 11, color: C.text3, fontWeight: '600', marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '600', color: C.text1 },

  permGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, gap: 8 },
  permChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#10b98112', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 },
  permText: { fontSize: 12, color: '#10b981', fontWeight: '600' },

  actionBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 14,
    padding: 16, gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  actionText: { flex: 1, fontSize: 15, fontWeight: '500', color: C.text1 },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.white, borderRadius: 14, padding: 16, gap: 10,
    borderWidth: 1.5, borderColor: C.error + '40',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: C.error },
});
