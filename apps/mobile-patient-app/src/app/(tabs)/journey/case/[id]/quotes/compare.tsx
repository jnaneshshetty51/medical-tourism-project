/**
 * Patient App - Quote Comparison Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { quotesService } from '@services/api/quotes';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function QuoteCompareScreen() {
  const router = useRouter();
  const [selectedQuotes, setSelectedQuotes] = useState<string[]>([]);

  const { data, isLoading } = useQuery({
    queryKey: ['quote-comparison', selectedQuotes],
    queryFn: () => quotesService.compare({ quoteIds: selectedQuotes }),
    enabled: selectedQuotes.length >= 2,
  });

  const handleCompare = () => {
    if (selectedQuotes.length < 2) {
      Alert.alert('Error', 'Please select at least 2 quotes to compare');
      return;
    }
    // Comparison data will be fetched via query
  };

  // This is a placeholder - in a real app, you'd have a list of quotes to select from
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Compare Quotes</Text>
        <Text style={styles.subtitle}>Select at least 2 quotes to compare</Text>
      </View>

      {isLoading && (
        <View style={styles.center}>
          <Text>Loading comparison...</Text>
        </View>
      )}

      {data?.comparison && (
        <View style={styles.comparison}>
          <View style={styles.comparisonHeader}>
            <Text style={styles.comparisonTitle}>Price Comparison</Text>
            <Text style={styles.priceRange}>
              {data.comparison.priceRange.min.toLocaleString()} -{' '}
              {data.comparison.priceRange.max.toLocaleString()}
            </Text>
            <Text style={styles.averagePrice}>
              Average: {data.comparison.averagePrice.toLocaleString()}
            </Text>
          </View>

          {data.comparison.quotes.map((quote: any) => (
            <View key={quote.id} style={styles.quoteCard}>
              <Text style={styles.quoteTitle}>{quote.procedureName}</Text>
              <Text style={styles.quotePrice}>
                {quote.currency} {quote.costMin} - {quote.costMax}
              </Text>
              {quote.hospital?.name && (
                <Text style={styles.quoteHospital}>{quote.hospital.name}</Text>
              )}
            </View>
          ))}
        </View>
      )}

      {!data && !isLoading && (
        <View style={styles.empty}>
          <Ionicons name="document-text-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Select quotes to compare</Text>
          <Text style={styles.emptySubtext}>
            Go back and select multiple quotes from your quotes list
          </Text>
        </View>
      )}
    </ScrollView>
  );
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
    paddingVertical: 40,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  comparison: {
    padding: 20,
  },
  comparisonHeader: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  comparisonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  priceRange: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 4,
  },
  averagePrice: {
    fontSize: 14,
    color: '#666',
  },
  quoteCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  quoteTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  quotePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  quoteHospital: {
    fontSize: 14,
    color: '#666',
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
    paddingHorizontal: 40,
  },
});
