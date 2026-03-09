/**
 * Admin App - Pages Layout (Stack Navigation)
 */

import { Stack, useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function PagesLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTintColor: '#0F172A',
        headerBackButtonDisplayMode: 'minimal' as any,
        headerShadowVisible: false,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
        headerLeft: () => (
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginRight: 16 }}
          >
            <Ionicons name="arrow-back" size={24} color="#0F172A" />
          </TouchableOpacity>
        ),
      }}
    >
      {/* Profile & Settings */}
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      <Stack.Screen name="settings/system" options={{ title: 'System Controls' }} />
      <Stack.Screen name="settings/features" options={{ title: 'Feature Toggles' }} />
      <Stack.Screen name="settings/countries" options={{ title: 'Country & Treatment Controls' }} />
      <Stack.Screen name="settings/policies" options={{ title: 'Policy & Rule Engine' }} />
      <Stack.Screen name="settings/policies/create" options={{ title: 'Create Policy Rule' }} />
      <Stack.Screen name="settings/policies/[id]" options={{ title: 'Edit Policy Rule' }} />

      {/* Cases */}
      <Stack.Screen name="cases/[id]" options={{ title: 'Case Details' }} />
      <Stack.Screen name="cases/[id]/timeline" options={{ title: 'Case Timeline' }} />

      {/* Patients */}
      <Stack.Screen name="patients" options={{ title: 'Patients' }} />
      <Stack.Screen name="patients/[id]" options={{ title: 'Patient Details' }} />

      {/* Partners */}
      <Stack.Screen name="partners/onboarding" options={{ title: 'Partner Onboarding' }} />
      <Stack.Screen name="partners/[id]" options={{ title: 'Partner Details' }} />

      {/* Finance */}
      <Stack.Screen name="finance/overrides" options={{ title: 'Financial Overrides' }} />
      <Stack.Screen name="payments" options={{ title: 'Payments' }} />
      <Stack.Screen name="settlements" options={{ title: 'Settlements' }} />
      <Stack.Screen name="invoices" options={{ title: 'Invoices' }} />
      <Stack.Screen name="commissions" options={{ title: 'Commissions' }} />

      {/* Compliance */}
      <Stack.Screen name="compliance" options={{ title: 'Compliance Review' }} />
      <Stack.Screen name="eligibility" options={{ title: 'Eligibility Approval' }} />
      <Stack.Screen name="opinions" options={{ title: 'Opinion Quality' }} />

      {/* Documents & Audit */}
      <Stack.Screen name="documents/legal" options={{ title: 'Legal Documents' }} />
      <Stack.Screen name="audit" options={{ title: 'Audit Trails' }} />

      {/* Doctors */}
      <Stack.Screen name="doctors/[id]" options={{ title: 'Doctor Details' }} />
      <Stack.Screen name="doctors/new/edit" options={{ title: 'Add Doctor' }} />

      {/* Country & Treatment detail editors */}
      <Stack.Screen name="settings/countries/[countryCode]" options={{ title: 'Edit Country Restrictions' }} />
      <Stack.Screen name="settings/treatments/[treatmentId]" options={{ title: 'Edit Treatment Restrictions' }} />

      {/* Compliance & Legal */}
      <Stack.Screen name="compliance/index" options={{ title: 'Compliance Dashboard' }} />
      <Stack.Screen name="compliance/consents" options={{ title: 'Consent Logs' }} />
      <Stack.Screen name="compliance/consents/[id]" options={{ title: 'Consent Details' }} />
      <Stack.Screen name="compliance/disclaimers" options={{ title: 'Medical Disclaimers' }} />
      <Stack.Screen name="compliance/no-guarantee" options={{ title: 'No-Guarantee Acknowledgements' }} />
      <Stack.Screen name="compliance/data-privacy" options={{ title: 'Data Privacy Acceptance' }} />
      <Stack.Screen name="compliance/incidents" options={{ title: 'Incident Management' }} />
      <Stack.Screen name="compliance/incidents/[id]" options={{ title: 'Incident Details' }} />

      {/* Hospitals & SLA */}
      <Stack.Screen name="hospitals" options={{ title: 'Hospitals' }} />
      <Stack.Screen name="hospitals/[id]" options={{ title: 'Hospital Details' }} />
      <Stack.Screen name="sla" options={{ title: 'SLA Monitoring' }} />

      {/* Analytics */}
      <Stack.Screen name="analytics" options={{ title: 'Analytics' }} />

      {/* Content Management */}
      <Stack.Screen name="content" options={{ title: 'Content Management' }} />
      <Stack.Screen name="content/[type]/[id]" options={{ title: 'Content Review' }} />
    </Stack>
  );
}
