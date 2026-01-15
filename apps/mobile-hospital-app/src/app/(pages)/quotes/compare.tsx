/**
 * Hospital App - Quotes Compare Screen
 * Enhanced with side-by-side comparison, feature matrix, and cost breakdown
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { quotesService } from '@/services/api/quotes';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '@/theme';
import { PremiumCard } from '@/components/PremiumCard';
import { PremiumButton } from '@/components/PremiumButton';

interface Quote {
  id: string;
  hospital: {
    id: string;
    name: string;
    city: string;
    country: string;
  };
  procedureName: string;
  costMin: number;
  costMax: number;
  currency: string;
  hospitalStayDays: number | null;
  totalStayDays: number | null;
  inclusions: string | any;
  exclusions: string | any;
  validity: string | null;
  status: string;
  createdAt: string;
}

export default function QuotesCompareScreen() {
  const { caseId, quoteIds } = useLocalSearchParams<{ caseId: string; quoteIds: string }>();
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<'overview' | 'features' | 'cost'>('overview');

  // Parse quote IDs from query string
  const quoteIdArray = quoteIds ? quoteIds.split(',') : [];

  const { data, isLoading, error } = useQuery({
    queryKey: ['compare-quotes', quoteIdArray],
    queryFn: async () => {
      const quotes = await Promise.all(
        quoteIdArray.map((id) => quotesService.getById(id))
      );
      return quotes.map((q) => q.quote);
    },
    enabled: quoteIdArray.length > 0,
  });

  const quotes: Quote[] = data || [];

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading quotes...</Text>
      </View>
    );
  }

  if (error || quotes.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading quotes</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Parse inclusions/exclusions
  const parseJsonField = (field: string | any): string[] => {
    if (!field) return [];
    if (typeof field === 'string') {
      try {
        const parsed = JSON.parse(field);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return field.split(',').map((s: string) => s.trim()).filter(Boolean);
      }
    }
    return Array.isArray(field) ? field : [];
  };

  // Get all unique features across all quotes
  const getAllFeatures = () => {
    const allInclusions = new Set<string>();
    const allExclusions = new Set<string>();

    quotes.forEach((quote) => {
      parseJsonField(quote.inclusions).forEach((inc) => allInclusions.add(inc));
      parseJsonField(quote.exclusions).forEach((exc) => allExclusions.add(exc));
    });

    return {
      inclusions: Array.from(allInclusions),
      exclusions: Array.from(allExclusions),
    };
  };

  const { inclusions: allInclusions, exclusions: allExclusions } = getAllFeatures();

  const renderOverview = () => (
    <ScrollView style={styles.content}>
      <View style={styles.comparisonContainer}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.headerCell}>
            <Text style={styles.headerText}>Feature</Text>
          </View>
          {quotes.map((quote, index) => (
            <View key={quote.id} style={styles.headerCell}>
              <Text style={styles.hospitalName} numberOfLines={2}>
                {quote.hospital.name}
              </Text>
              <Text style={styles.hospitalLocation}>
                {quote.hospital.city}, {quote.hospital.country}
              </Text>
            </View>
          ))}
        </View>

        {/* Procedure Name */}
        <View style={styles.comparisonRow}>
          <View style={styles.labelCell}>
            <Text style={styles.labelText}>Procedure</Text>
          </View>
          {quotes.map((quote) => (
            <View key={quote.id} style={styles.valueCell}>
              <Text style={styles.valueText}>{quote.procedureName}</Text>
            </View>
          ))}
        </View>

        {/* Cost Range */}
        <View style={styles.comparisonRow}>
          <View style={styles.labelCell}>
            <Text style={styles.labelText}>Cost Range</Text>
          </View>
          {quotes.map((quote) => (
            <View key={quote.id} style={styles.valueCell}>
              <Text style={styles.costText}>
                {quote.currency} {quote.costMin?.toLocaleString() || '0'} -{' '}
                {quote.costMax?.toLocaleString() || '0'}
              </Text>
              <Text style={styles.costAverage}>
                Avg: {quote.currency}{' '}
                {Math.round(((quote.costMin || 0) + (quote.costMax || 0)) / 2).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Hospital Stay */}
        <View style={styles.comparisonRow}>
          <View style={styles.labelCell}>
            <Text style={styles.labelText}>Hospital Stay</Text>
          </View>
          {quotes.map((quote) => (
            <View key={quote.id} style={styles.valueCell}>
              <Text style={styles.valueText}>
                {quote.hospitalStayDays || 'N/A'} days
              </Text>
            </View>
          ))}
        </View>

        {/* Total Stay */}
        <View style={styles.comparisonRow}>
          <View style={styles.labelCell}>
            <Text style={styles.labelText}>Total Stay</Text>
          </View>
          {quotes.map((quote) => (
            <View key={quote.id} style={styles.valueCell}>
              <Text style={styles.valueText}>
                {quote.totalStayDays || 'N/A'} days
              </Text>
            </View>
          ))}
        </View>

        {/* Validity */}
        <View style={styles.comparisonRow}>
          <View style={styles.labelCell}>
            <Text style={styles.labelText}>Validity</Text>
          </View>
          {quotes.map((quote) => (
            <View key={quote.id} style={styles.valueCell}>
              <Text style={styles.valueText}>
                {quote.validity || 'N/A'}
              </Text>
            </View>
          ))}
        </View>

        {/* Status */}
        <View style={styles.comparisonRow}>
          <View style={styles.labelCell}>
            <Text style={styles.labelText}>Status</Text>
          </View>
          {quotes.map((quote) => (
            <View key={quote.id} style={styles.valueCell}>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      quote.status === 'ACCEPTED'
                        ? colors.status.success + '15'
                        : quote.status === 'PENDING'
                          ? colors.status.info + '15'
                          : quote.status === 'REJECTED'
                            ? colors.status.error + '15'
                            : colors.status.warning + '15',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    {
                      color:
                        quote.status === 'ACCEPTED'
                          ? colors.status.success
                          : quote.status === 'REJECTED'
                            ? colors.status.error
                            : colors.status.warning,
                    },
                  ]}
                >
                  {quote.status}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderFeatures = () => (
    <ScrollView style={styles.content}>
      {/* Inclusions Comparison */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Inclusions</Text>
        <PremiumCard variant="outlined" style={styles.featureMatrixCard}>
          <View style={styles.featureMatrix}>
            <View style={styles.matrixHeader}>
              <View style={styles.matrixLabelCell}>
                <Text style={styles.matrixLabelText}>Feature</Text>
              </View>
              {quotes.map((quote) => (
                <View key={quote.id} style={styles.matrixHeaderCell}>
                  <Text style={styles.matrixHeaderText} numberOfLines={2}>
                    {quote.hospital.name}
                  </Text>
                </View>
              ))}
            </View>

            {allInclusions.map((feature, index) => (
              <View key={index} style={styles.matrixRow}>
                <View style={styles.matrixLabelCell}>
                  <Text style={styles.matrixFeatureText}>{feature}</Text>
                </View>
                {quotes.map((quote) => {
                  const quoteInclusions = parseJsonField(quote.inclusions);
                  const hasFeature = quoteInclusions.includes(feature);
                  return (
                    <View key={quote.id} style={styles.matrixValueCell}>
                      <Ionicons
                        name={hasFeature ? 'checkmark-circle' : 'close-circle-outline'}
                        size={22}
                        color={hasFeature ? colors.status.success : colors.text.tertiary}
                        style={{ opacity: hasFeature ? 1 : 0.3 }}
                      />
                    </View>
                  );
                })}
              </View>
            ))}

            {allInclusions.length === 0 && (
              <View style={styles.emptyFeature}>
                <Text style={styles.emptyFeatureText}>No inclusions to compare</Text>
              </View>
            )}
          </View>
        </PremiumCard>
      </View>

      {/* Exclusions Comparison */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Exclusions</Text>
        <PremiumCard variant="outlined" style={styles.featureMatrixCard}>
          <View style={styles.featureMatrix}>
            <View style={styles.matrixHeader}>
              <View style={styles.matrixLabelCell}>
                <Text style={styles.matrixLabelText}>Feature</Text>
              </View>
              {quotes.map((quote) => (
                <View key={quote.id} style={styles.matrixHeaderCell}>
                  <Text style={styles.matrixHeaderText} numberOfLines={2}>
                    {quote.hospital.name}
                  </Text>
                </View>
              ))}
            </View>

            {allExclusions.map((feature, index) => (
              <View key={index} style={styles.matrixRow}>
                <View style={styles.matrixLabelCell}>
                  <Text style={styles.matrixFeatureText}>{feature}</Text>
                </View>
                {quotes.map((quote) => {
                  const quoteExclusions = parseJsonField(quote.exclusions);
                  const hasFeature = quoteExclusions.includes(feature);
                  return (
                    <View key={quote.id} style={styles.matrixValueCell}>
                      <Ionicons
                        name={hasFeature ? 'close-circle' : 'checkmark-circle-outline'}
                        size={22}
                        color={hasFeature ? colors.status.error : colors.status.success}
                        style={{ opacity: hasFeature ? 1 : 0.2 }}
                      />
                    </View>
                  );
                })}
              </View>
            ))}

            {allExclusions.length === 0 && (
              <View style={styles.emptyFeature}>
                <Text style={styles.emptyFeatureText}>No exclusions to compare</Text>
              </View>
            )}
          </View>
        </PremiumCard>
      </View>
    </ScrollView>
  );

  const renderCostBreakdown = () => {
    // Calculate cost differences
    const costs = quotes.map((q) => ({
      min: q.costMin || 0,
      max: q.costMax || 0,
      avg: Math.round(((q.costMin || 0) + (q.costMax || 0)) / 2),
      currency: q.currency,
      quote: q,
    }));

    const minCost = Math.min(...costs.map((c) => c.min));
    const maxCost = Math.max(...costs.map((c) => c.max));
    const avgCosts = costs.map((c) => c.avg);
    const minAvg = Math.min(...avgCosts);
    const maxAvg = Math.max(...avgCosts);

    return (
      <ScrollView style={styles.content}>
        <View style={styles.costSection}>
          <Text style={styles.sectionTitle}>Cost Breakdown Comparison</Text>

          {/* Cost Range Bars */}
          <View style={styles.costBreakdown}>
            {costs.map((cost, index) => {
              const minPercent = ((cost.min - minCost) / (maxCost - minCost || 1)) * 100;
              const maxPercent = ((cost.max - minCost) / (maxCost - minCost || 1)) * 100;
              const avgPercent = ((cost.avg - minAvg) / (maxAvg - minAvg || 1)) * 100;

              return (
                <PremiumCard key={cost.quote.id} style={styles.costItemCard}>
                  <View style={styles.costItemHeader}>
                    <Text style={styles.costHospitalName}>{cost.quote.hospital.name}</Text>
                    <View
                      style={[
                        styles.bestValueBadge,
                        cost.avg === minAvg && { backgroundColor: colors.status.success + '15' },
                      ]}
                    >
                      {cost.avg === minAvg && (
                        <Text style={[styles.bestValueText, { color: colors.status.success }]}>
                          Best Value
                        </Text>
                      )}
                    </View>
                  </View>

                  {/* Cost Range Visualization */}
                  <View style={styles.costBarContainer}>
                    <View style={styles.costBarBackground}>
                      <View
                        style={[
                          styles.costBarMin,
                          {
                            left: `${minPercent}%`,
                            width: `${Math.max(2, maxPercent - minPercent)}%`,
                          },
                        ]}
                      />
                      <View
                        style={[
                          styles.costBarAvg,
                          { left: `${avgPercent}%` },
                        ]}
                      />
                    </View>
                  </View>

                  {/* Cost Values */}
                  <View style={styles.costValues}>
                    <View style={styles.costValueItem}>
                      <Text style={styles.costValueLabel}>Min</Text>
                      <Text style={styles.costValueAmount}>
                        {cost.currency} {cost.min.toLocaleString()}
                      </Text>
                    </View>
                    <View style={styles.costValueItem}>
                      <Text style={styles.costValueLabel}>Average</Text>
                      <Text
                        style={[
                          styles.costValueAmount,
                          cost.avg === minAvg && { color: colors.status.success },
                        ]}
                      >
                        {cost.currency} {cost.avg.toLocaleString()}
                      </Text>
                    </View>
                    <View style={styles.costValueItem}>
                      <Text style={styles.costValueLabel}>Max</Text>
                      <Text style={styles.costValueAmount}>
                        {cost.currency} {cost.max.toLocaleString()}
                      </Text>
                    </View>
                  </View>

                  {/* Difference from cheapest */}
                  {cost.avg !== minAvg && (
                    <View style={styles.costDifference}>
                      <Text style={styles.costDifferenceText}>
                        {((cost.avg - minAvg) / minAvg * 100).toFixed(1)}% more expensive than
                        cheapest option
                      </Text>
                    </View>
                  )}
                </PremiumCard>
              );
            })}
          </View>

          {/* Summary */}
          <View style={styles.costSummary}>
            <Text style={styles.summaryTitle}>Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Lowest Cost:</Text>
              <Text style={styles.summaryValue}>
                {costs.find((c) => c.avg === minAvg)?.currency} {minAvg.toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Highest Cost:</Text>
              <Text style={styles.summaryValue}>
                {costs.find((c) => c.avg === maxAvg)?.currency} {maxAvg.toLocaleString()}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Price Difference:</Text>
              <Text style={styles.summaryValue}>
                {costs.find((c) => c.avg === maxAvg)?.currency}{' '}
                {(maxAvg - minAvg).toLocaleString()} (
                {(((maxAvg - minAvg) / minAvg) * 100).toFixed(1)}%)
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Compare Quotes</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'overview' && styles.tabActive]}
          onPress={() => setSelectedTab('overview')}
        >
          <Ionicons
            name="list"
            size={20}
            color={selectedTab === 'overview' ? colors.text.inverse : colors.text.secondary}
          />
          <Text
            style={[
              styles.tabText,
              selectedTab === 'overview' && styles.tabTextActive,
            ]}
          >
            Overview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'features' && styles.tabActive]}
          onPress={() => setSelectedTab('features')}
        >
          <Ionicons
            name="grid"
            size={20}
            color={selectedTab === 'features' ? colors.text.inverse : colors.text.secondary}
          />
          <Text
            style={[
              styles.tabText,
              selectedTab === 'features' && styles.tabTextActive,
            ]}
          >
            Features
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'cost' && styles.tabActive]}
          onPress={() => setSelectedTab('cost')}
        >
          <Ionicons
            name="cash"
            size={20}
            color={selectedTab === 'cost' ? colors.text.inverse : colors.text.secondary}
          />
          <Text
            style={[
              styles.tabText,
              selectedTab === 'cost' && styles.tabTextActive,
            ]}
          >
            Cost
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {selectedTab === 'overview' && renderOverview()}
      {selectedTab === 'features' && renderFeatures()}
      {selectedTab === 'cost' && renderCostBreakdown()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
    marginTop: spacing.md,
  },
  backButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  backButtonText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    paddingHorizontal: spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    margin: spacing.xs,
  },
  tabActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  tabText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  tabTextActive: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.bold,
  },
  content: {
    flex: 1,
    paddingBottom: spacing.xl,
  },
  comparisonContainer: {
    backgroundColor: colors.background.primary,
    margin: spacing.base,
    borderRadius: 16,
    overflow: 'hidden',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: colors.primary.DEFAULT,
    borderBottomWidth: 3,
    borderBottomColor: colors.primary[700] + '30',
  },
  headerCell: {
    flex: 1,
    padding: spacing.md,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  hospitalName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
    marginBottom: 4,
  },
  hospitalLocation: {
    fontSize: typography.fontSize.xs,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: typography.fontWeight.medium,
  },
  comparisonRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    minHeight: 60,
  },
  labelCell: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRightWidth: 1,
    borderRightColor: colors.border.light,
    justifyContent: 'center',
  },
  labelText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  valueCell: {
    flex: 1,
    padding: spacing.md,
    borderRightWidth: 1,
    borderRightColor: colors.border.light,
    justifyContent: 'center',
  },
  valueText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  costText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: 2,
  },
  costAverage: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  section: {
    margin: spacing.base,
    padding: 0, // Let child card handle padding
    backgroundColor: 'transparent',
  },
  featureMatrixCard: {
    padding: 0,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
    paddingHorizontal: spacing.xs,
  },
  featureMatrix: {
    borderRadius: 0,
    overflow: 'hidden',
  },
  matrixHeader: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  matrixLabelCell: {
    flex: 1,
    padding: spacing.md,
    borderRightWidth: 1,
    borderRightColor: colors.border.light,
    justifyContent: 'center',
  },
  matrixLabelText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  matrixHeaderCell: {
    flex: 1,
    padding: spacing.md,
    borderRightWidth: 1,
    borderRightColor: colors.border.light,
    justifyContent: 'center',
  },
  matrixHeaderText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    textAlign: 'center',
  },
  matrixRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    minHeight: 50,
  },
  matrixValueCell: {
    flex: 1,
    padding: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matrixFeatureText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  emptyFeature: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyFeatureText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  costSection: {
    padding: spacing.base,
  },
  costBreakdown: {
    gap: spacing.base,
  },
  costItemCard: {
    padding: spacing.lg,
    marginBottom: spacing.base,
  },
  costItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  costHospitalName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  bestValueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  bestValueText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  costBarContainer: {
    height: 12,
    backgroundColor: colors.background.secondary,
    borderRadius: 6,
    marginVertical: spacing.md,
    overflow: 'hidden',
  },
  costBarBackground: {
    flex: 1,
    position: 'relative',
  },
  costBarMin: {
    position: 'absolute',
    height: '100%',
    backgroundColor: colors.primary.DEFAULT + '40',
    borderRadius: 6,
  },
  costBarAvg: {
    position: 'absolute',
    width: 4,
    height: '100%',
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 2,
    zIndex: 2,
  },
  costValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  costValueItem: {
    alignItems: 'center',
  },
  costValueLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  costValueAmount: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  costDifference: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  costDifferenceText: {
    fontSize: typography.fontSize.xs,
    fontStyle: 'italic',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  costSummary: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.background.primary,
    borderRadius: 16,
    ...shadows.lg,
  },
  summaryTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  summaryValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
});
