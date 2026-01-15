import { Stack } from 'expo-router';
import { colors } from '../../theme';

export default function PagesLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: true,
                headerStyle: {
                    backgroundColor: colors.background.primary,
                },
                headerTintColor: colors.text.primary,
                headerBackTitleVisible: false,
                headerShadowVisible: false,
            }}
        >
            {/* Modal Screens */}
            <Stack.Screen name="settings" options={{ presentation: 'modal', title: 'Settings' }} />
            <Stack.Screen name="profile/edit" options={{ presentation: 'modal', title: 'Edit Profile' }} />
            
            {/* Main Screens */}
            <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
            <Stack.Screen name="analytics" options={{ title: 'Analytics' }} />
            <Stack.Screen name="reports" options={{ title: 'Advanced Reports' }} />
            <Stack.Screen name="profile" options={{ title: 'Profile' }} />
            
            {/* Scheduling Screens */}
            <Stack.Screen name="appointments" options={{ title: 'Appointments' }} />
            <Stack.Screen name="appointments/[id]" options={{ title: 'Appointment Details' }} />
            <Stack.Screen name="bookings" options={{ title: 'Bookings' }} />
            <Stack.Screen name="availability" options={{ title: 'Availability' }} />
            <Stack.Screen name="consultations/[id]" options={{ title: 'Consultation Details' }} />
            <Stack.Screen name="consultations/[id]/video" options={{ title: 'Video Consultation', presentation: 'modal' }} />
            
            {/* Medical Team Screens */}
            <Stack.Screen name="doctors" options={{ title: 'Doctors' }} />
            <Stack.Screen name="doctors/[id]" options={{ title: 'Doctor Details' }} />
            <Stack.Screen name="doctors/[id]/edit" options={{ title: 'Edit Doctor' }} />
            <Stack.Screen name="doctors/add" options={{ title: 'Add Doctor' }} />
            <Stack.Screen name="surgeons" options={{ title: 'Surgeons' }} />
            <Stack.Screen name="surgeons/[id]" options={{ title: 'Surgeon Details' }} />
            <Stack.Screen name="surgeons/[id]/edit" options={{ title: 'Edit Surgeon' }} />
            <Stack.Screen name="surgeons/add" options={{ title: 'Add Surgeon' }} />
            <Stack.Screen name="team/invite" options={{ title: 'Invite Team Member' }} />
            
            {/* Case Detail Screens (nested routes) */}
            <Stack.Screen name="cases/[id]" options={{ title: 'Case Details' }} />
            <Stack.Screen name="cases/[id]/create-quote" options={{ title: 'Create Quote' }} />
            <Stack.Screen name="cases/[id]/documents" options={{ title: 'Case Documents' }} />
            <Stack.Screen name="cases/[id]/messages" options={{ title: 'Case Messages' }} />
            <Stack.Screen name="cases/[id]/timeline" options={{ title: 'Case Timeline' }} />
            
            {/* Quote Screens */}
            <Stack.Screen name="quotes/[id]" options={{ title: 'Quote Details' }} />
            <Stack.Screen name="quotes/compare" options={{ title: 'Compare Quotes' }} />
            <Stack.Screen name="quotes/recommendations" options={{ title: 'Quote Recommendations' }} />
            
            {/* Other Screens */}
            <Stack.Screen name="surveys" options={{ title: 'Surveys' }} />
            <Stack.Screen name="surveys/[id]" options={{ title: 'Survey Details' }} />
            <Stack.Screen name="surveys/[id]/edit" options={{ title: 'Edit Survey' }} />
            <Stack.Screen name="surveys/[id]/analytics" options={{ title: 'Survey Analytics' }} />
            <Stack.Screen name="documents-requests" options={{ title: 'Document Requests' }} />
            <Stack.Screen name="documents-requests/[id]" options={{ title: 'Request Details' }} />
            <Stack.Screen name="documents-requests/create" options={{ title: 'Create Request' }} />
            <Stack.Screen name="quality/metrics" options={{ title: 'Quality Metrics' }} />
            <Stack.Screen name="quality/testimonials" options={{ title: 'Testimonials' }} />
            <Stack.Screen name="quality/testimonials/[id]" options={{ title: 'Testimonial Details' }} />
            <Stack.Screen name="quality/testimonials/analytics" options={{ title: 'Testimonial Analytics' }} />
            {/* Finance Screens */}
            <Stack.Screen name="finance/payments" options={{ title: 'Payments' }} />
            <Stack.Screen name="finance/payments/[id]" options={{ title: 'Payment Details' }} />
            <Stack.Screen name="finance/payments/advance" options={{ title: 'Record Advance Payment' }} />
            <Stack.Screen name="finance/payments/balance" options={{ title: 'Record Balance Payment' }} />
            <Stack.Screen name="finance/payments/refund" options={{ title: 'Process Refund' }} />
            <Stack.Screen name="finance/payments/history" options={{ title: 'Payment History' }} />
            <Stack.Screen name="finance/payments/reports" options={{ title: 'Payment Reports' }} />
            <Stack.Screen name="finance/settlements" options={{ title: 'Settlements' }} />
            <Stack.Screen name="finance/settlements/[id]" options={{ title: 'Settlement Details' }} />
            <Stack.Screen name="finance/controls" options={{ title: 'Financial Controls' }} />
            <Stack.Screen name="finance/controls/thresholds" options={{ title: 'Approval Thresholds' }} />
            <Stack.Screen name="finance/controls/audit-trail" options={{ title: 'Audit Trail' }} />
            <Stack.Screen name="finance/controls/export" options={{ title: 'Export to Accounting' }} />
            <Stack.Screen name="dashboard/next-actions" options={{ title: 'Next Actions' }} />
        </Stack>
    );
}
