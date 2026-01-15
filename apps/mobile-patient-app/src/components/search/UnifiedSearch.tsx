/**
 * Unified Search Component
 * Search across cases, appointments, documents, and messages
 */

import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { casesService } from '@services/api/cases';
import { appointmentsService } from '@services/api/appointments';
import { messagesService } from '@services/api/messages';
import { documentsRequestsService } from '@services/api/documents-requests';

interface SearchResult {
  id: string;
  type: 'case' | 'appointment' | 'message' | 'document';
  title: string;
  subtitle: string;
  date?: string;
  link: string;
}

interface UnifiedSearchProps {
  onResultPress?: (result: SearchResult) => void;
}

export default function UnifiedSearch({ onResultPress }: UnifiedSearchProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'cases' | 'appointments' | 'messages' | 'documents'>('all');

  // Search queries
  const { data: casesData, isLoading: casesLoading } = useQuery({
    queryKey: ['search-cases', searchQuery],
    queryFn: () => casesService.getAll(),
    enabled: searchQuery.length >= 2 && (searchType === 'all' || searchType === 'cases'),
    select: (data) => {
      if (!searchQuery) return [];
      const query = searchQuery.toLowerCase();
      return data.cases
        .filter((caseItem: any) =>
          caseItem.treatmentType?.toLowerCase().includes(query) ||
          caseItem.caseReference?.toLowerCase().includes(query) ||
          caseItem.destinationCity?.toLowerCase().includes(query)
        )
        .map((caseItem: any) => ({
          id: caseItem.id,
          type: 'case' as const,
          title: caseItem.treatmentType || 'Medical Case',
          subtitle: `Ref: ${caseItem.caseReference}`,
          date: caseItem.createdAt,
          link: `/(tabs)/journey/case/${caseItem.id}`,
        }));
    },
  });

  const { data: appointmentsData, isLoading: appointmentsLoading } = useQuery({
    queryKey: ['search-appointments', searchQuery],
    queryFn: () => appointmentsService.getAll({ filter: 'all' }),
    enabled: searchQuery.length >= 2 && (searchType === 'all' || searchType === 'appointments'),
    select: (data) => {
      if (!searchQuery) return [];
      const query = searchQuery.toLowerCase();
      return (data?.appointments || [])
        .filter((apt: any) =>
          apt.type?.toLowerCase().includes(query) ||
          apt.doctor?.name?.toLowerCase().includes(query) ||
          apt.location?.toLowerCase().includes(query)
        )
        .map((apt: any) => ({
          id: apt.id,
          type: 'appointment' as const,
          title: apt.type || 'Appointment',
          subtitle: apt.doctor ? `Dr. ${apt.doctor.name}` : apt.location || '',
          date: apt.date,
          link: `/(tabs)/journey/case/${apt.caseId}/appointments/${apt.id}`,
        }));
    },
  });

  const { data: messagesData, isLoading: messagesLoading } = useQuery({
    queryKey: ['search-messages', searchQuery],
    queryFn: () => messagesService.search(searchQuery),
    enabled: searchQuery.length >= 2 && (searchType === 'all' || searchType === 'messages'),
    select: (data) => {
      return (data?.messages || []).map((msg: any) => ({
        id: msg.id,
        type: 'message' as const,
        title: msg.content.substring(0, 50) + (msg.content.length > 50 ? '...' : ''),
        subtitle: msg.sender?.name || 'Unknown',
        date: msg.createdAt,
        link: `/(tabs)/help/messages/${msg.conversationId || msg.id}`,
      }));
    },
  });

  const { data: documentsData, isLoading: documentsLoading } = useQuery({
    queryKey: ['search-documents', searchQuery],
    queryFn: () => documentsRequestsService.getAll(),
    enabled: searchQuery.length >= 2 && (searchType === 'all' || searchType === 'documents'),
    select: (data) => {
      if (!searchQuery) return [];
      const query = searchQuery.toLowerCase();
      return (data?.requests || [])
        .filter((doc: any) =>
          doc.documentType?.toLowerCase().includes(query) ||
          doc.title?.toLowerCase().includes(query) ||
          doc.description?.toLowerCase().includes(query)
        )
        .map((doc: any) => ({
          id: doc.id,
          type: 'document' as const,
          title: doc.title || doc.documentType || 'Document',
          subtitle: doc.status || 'Pending',
          date: doc.createdAt,
          link: `/(tabs)/records`,
        }));
    },
  });

  const isLoading = casesLoading || appointmentsLoading || messagesLoading || documentsLoading;

  // Combine all results
  const allResults: SearchResult[] = [
    ...(casesData || []),
    ...(appointmentsData || []),
    ...(messagesData || []),
    ...(documentsData || []),
  ].sort((a, b) => {
    if (a.date && b.date) {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    return 0;
  });

  const handleResultPress = (result: SearchResult) => {
    if (onResultPress) {
      onResultPress(result);
    } else {
      router.push(result.link as any);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'case':
        return 'folder';
      case 'appointment':
        return 'calendar';
      case 'message':
        return 'chatbubble';
      case 'document':
        return 'document-text';
      default:
        return 'ellipse';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'case':
        return '#007AFF';
      case 'appointment':
        return '#34C759';
      case 'message':
        return '#FF9500';
      case 'document':
        return '#8E8E93';
      default:
        return '#666';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search cases, appointments, messages..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter buttons */}
      {searchQuery.length >= 2 && (
        <View style={styles.filters}>
          {(['all', 'cases', 'appointments', 'messages', 'documents'] as const).map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.filterButton, searchType === type && styles.filterButtonActive]}
              onPress={() => setSearchType(type)}
            >
              <Text
                style={[styles.filterText, searchType === type && styles.filterTextActive]}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Results */}
      {searchQuery.length < 2 ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Start typing to search</Text>
          <Text style={styles.emptySubtext}>Search across cases, appointments, messages, and documents</Text>
        </View>
      ) : isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : allResults.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No results found</Text>
          <Text style={styles.emptySubtext}>Try different search terms</Text>
        </View>
      ) : (
        <FlatList
          data={allResults}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.resultItem}
              onPress={() => handleResultPress(item)}
            >
              <View style={[styles.typeIcon, { backgroundColor: getTypeColor(item.type) + '20' }]}>
                <Ionicons name={getTypeIcon(item.type) as any} size={20} color={getTypeColor(item.type)} />
              </View>
              <View style={styles.resultContent}>
                <Text style={styles.resultTitle}>{item.title}</Text>
                <Text style={styles.resultSubtitle}>{item.subtitle}</Text>
                {item.date && (
                  <Text style={styles.resultDate}>
                    {new Date(item.date).toLocaleDateString()}
                  </Text>
                )}
              </View>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 8,
  },
  searchIcon: {
    marginLeft: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  filters: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: 16,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  typeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  resultSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  resultDate: {
    fontSize: 12,
    color: '#999',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
