/**
 * Admin App - Settings Hub Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

interface SettingItem {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
  requiresSuperAdmin?: boolean;
}

const SETTINGS_SECTIONS: { title: string; items: SettingItem[] }[] = [
  {
    title: 'System',
    items: [
      {
        title: 'System Controls',
        subtitle: 'Manage global on/off switches and maintenance mode',
        icon: 'toggle-outline',
        color: '#6366f1',
        route: '/(pages)/settings/system',
        requiresSuperAdmin: true,
      },
      {
        title: 'Feature Toggles',
        subtitle: 'Enable or disable specific platform features',
        icon: 'flask-outline',
        color: '#8b5cf6',
        route: '/(pages)/settings/features',
        requiresSuperAdmin: true,
      },
    ],
  },
  {
    title: 'Operations',
    items: [
      {
        title: 'Country & Treatment Controls',
        subtitle: 'Manage supported countries and treatment categories',
        icon: 'globe-outline',
        color: '#3b82f6',
        route: '/(pages)/settings/countries',
      },
      {
        title: 'Policy & Rule Engine',
        subtitle: 'Configure business rules, SLA policies, and automation',
        icon: 'document-text-outline',
        color: '#10b981',
        route: '/(pages)/settings/policies',
      },
    ],
  },
  {
    title: 'App',
    items: [
      {
        title: 'Notifications',
        subtitle: 'Manage notification preferences',
        icon: 'notifications-outline',
        color: '#f59e0b',
        route: '/(pages)/notifications',
      },
      {
        title: 'My Profile',
        subtitle: 'View and update your account details',
        icon: 'person-outline',
        color: '#64748b',
        route: '/(pages)/profile',
      },
    ],
  },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {SETTINGS_SECTIONS.map(section => (
        <View key={section.title} style={s.section}>
          <Text style={s.sectionTitle}>{section.title}</Text>
          <View style={s.card}>
            {section.items.map((item, i) => {
              const locked = item.requiresSuperAdmin && !isSuperAdmin;
              return (
                <TouchableOpacity
                  key={item.title}
                  style={[s.row, i < section.items.length - 1 && s.rowBorder, locked && s.rowDisabled]}
                  activeOpacity={locked ? 1 : 0.75}
                  onPress={() => !locked && router.push(item.route as any)}
                >
                  <View style={[s.iconWrap, { backgroundColor: item.color + '15' }]}>
                    <Ionicons name={item.icon} size={20} color={locked ? C.text3 : item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={s.titleRow}>
                      <Text style={[s.rowTitle, locked && s.rowTitleDisabled]}>{item.title}</Text>
                      {locked && (
                        <View style={s.lockBadge}>
                          <Ionicons name="lock-closed" size={11} color={C.text3} />
                          <Text style={s.lockText}>Super Admin</Text>
                        </View>
                      )}
                    </View>
                    <Text style={s.rowSubtitle} numberOfLines={2}>{item.subtitle}</Text>
                  </View>
                  {!locked && <Ionicons name="chevron-forward" size={18} color={C.text3} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      {/* Version info */}
      <View style={s.versionWrap}>
        <Text style={s.versionText}>Admin App v1.0.0</Text>
        <Text style={s.versionText}>Logged in as {user?.role?.replace(/_/g, ' ')}</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: C.text3,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginLeft: 4,
  },
  card: {
    backgroundColor: C.white, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowDisabled: { opacity: 0.5 },
  iconWrap: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: C.text1 },
  rowTitleDisabled: { color: C.text2 },
  rowSubtitle: { fontSize: 12, color: C.text3, lineHeight: 16 },
  lockBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.bg, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  lockText: { fontSize: 10, color: C.text3, fontWeight: '600' },
  versionWrap: { alignItems: 'center', marginTop: 32, gap: 4 },
  versionText: { fontSize: 12, color: C.text3 },
});
