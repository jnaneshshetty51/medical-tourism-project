/**
 * Patient App - Case Details Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { casesService } from '@services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import CaseTracker from '@components/cases/CaseTracker';
import { socialShareService } from '@services/socialShareService';
import { theme } from '@theme';

export default function CaseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['case', id],
    queryFn: () => casesService.getById(id!),
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text>Loading case details...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading case</Text>
      </View>
    );
  }

  const caseData = data.case;

  const handleShare = async () => {
    await socialShareService.shareCase({
      id: caseData.id,
      treatmentType: caseData.treatmentType || 'Medical Case',
      caseReference: caseData.caseReference,
      status: caseData.status,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>{caseData.treatmentType || 'Medical Case'}</Text>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
          >
            <Ionicons name="share-social" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(caseData.status) }]}>
          <Text style={styles.statusText}>{caseData.status}</Text>
        </View>
      </View>

      {/* Case Tracker with Timeline & SLA */}
      <CaseTracker
        status={caseData.status}
        slaInfo={{
          expectedResponse: '24-48 Hours',
          nextStep: 'Medical Review by Specialist'
        }}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Case Information</Text>
        <View style={styles.infoRow}>
          <Ionicons name="document-text" size={20} color="#666" />
          <Text style={styles.infoLabel}>Reference:</Text>
          <Text style={styles.infoValue}>{caseData.caseReference}</Text>
        </View>
        {caseData.destinationCity && (
          <View style={styles.infoRow}>
            <Ionicons name="location" size={20} color="#666" />
            <Text style={styles.infoLabel}>Destination:</Text>
            <Text style={styles.infoValue}>{caseData.destinationCity}</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/documents`)}
        >
          <Ionicons name="document-text" size={20} color="#007AFF" />
          <Text style={styles.actionText}>Documents</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/messages`)}
        >
          <Ionicons name="chatbubbles" size={20} color="#007AFF" />
          <Text style={styles.actionText}>Messages</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/treatment`)}
        >
          <Ionicons name="pulse" size={20} color="#007AFF" />
          <Text style={styles.actionText}>Treatment Status</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/quotes`)}
        >
          <Ionicons name="pricetag" size={20} color={theme.colors.primary} />
          <Text style={styles.actionText}>Quotes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/payments`)}
        >
          <Ionicons name="card" size={20} color={theme.colors.primary} />
          <Text style={styles.actionText}>Payments</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/timeline`)}
        >
          <Ionicons name="time" size={20} color={theme.colors.primary} />
          <Text style={styles.actionText}>Timeline</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/discharge`)}
        >
          <Ionicons name="fitness" size={20} color="#007AFF" />
          <Text style={styles.actionText}>Recovery & Discharge</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/opinion`)}
        >
          <Ionicons name="medical" size={20} color="#007AFF" />
          <Text style={styles.actionText}>Opinion</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(tabs)/journey/case/${id}/follow_up`)}
        >
          <Ionicons name="calendar-outline" size={20} color="#007AFF" />
          <Text style={styles.actionText}>Follow-up Care</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    NEW: '#007AFF',
    REVIEW: '#FF9500',
    QUOTE_SHARED: '#34C759',
    COMPLETED: '#8E8E93',
    CLOSED: '#8E8E93',
  };
  return colors[status] || '#8E8E93';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
    color: '#333',
  },
  shareButton: {
    padding: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 12,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  error: {
    color: '#ff3b30',
  },
});
