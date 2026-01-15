/**
 * Advanced Charts Component
 * Revenue, Cases, and Quotes trend charts with custom date ranges
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { theme } from '../../theme';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 40;

export type DateRange = '7d' | '30d' | '90d' | 'custom';
export type ChartType = 'revenue' | 'cases' | 'quotes' | 'conversion';

interface AdvancedChartsProps {
  onDateRangeChange?: (range: DateRange, startDate?: Date, endDate?: Date) => void;
}

export default function AdvancedCharts({ onDateRangeChange }: AdvancedChartsProps) {
  const [selectedRange, setSelectedRange] = useState<DateRange>('30d');
  const [selectedChart, setSelectedChart] = useState<ChartType>('revenue');
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);

  const getDateRange = (range: DateRange) => {
    const end = new Date();
    switch (range) {
      case '7d':
        return { start: subDays(end, 7), end };
      case '30d':
        return { start: subDays(end, 30), end };
      case '90d':
        return { start: subDays(end, 90), end };
      case 'custom':
        return {
          start: customStartDate || subDays(end, 30),
          end: customEndDate || end,
        };
      default:
        return { start: subDays(end, 30), end };
    }
  };

  const { start, end } = getDateRange(selectedRange);

  // Mock data - In production, fetch from API based on date range
  const generateChartData = (type: ChartType) => {
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const labels: string[] = [];
    const values: number[] = [];

    for (let i = 0; i < days; i++) {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      labels.push(format(date, 'MMM dd'));
      
      // Generate mock data
      switch (type) {
        case 'revenue':
          values.push(Math.floor(Math.random() * 50000) + 10000);
          break;
        case 'cases':
          values.push(Math.floor(Math.random() * 20) + 5);
          break;
        case 'quotes':
          values.push(Math.floor(Math.random() * 15) + 3);
          break;
        case 'conversion':
          values.push(Math.floor(Math.random() * 30) + 10);
          break;
      }
    }

    return { labels, values };
  };

  const chartData = generateChartData(selectedChart);

  const handleRangeChange = (range: DateRange) => {
    setSelectedRange(range);
    const { start, end } = getDateRange(range);
    onDateRangeChange?.(range, start, end);
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(13, 79, 110, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: theme.colors.primary,
    },
  };

  const renderChart = () => {
    const data = {
      labels: chartData.labels.slice(-7), // Show last 7 labels for readability
      datasets: [
        {
          data: chartData.values,
          color: (opacity = 1) => `rgba(13, 79, 110, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    };

    switch (selectedChart) {
      case 'revenue':
        return (
          <LineChart
            data={data}
            width={CHART_WIDTH}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
            withVerticalLabels={true}
            withHorizontalLabels={true}
            withDots={true}
            withShadow={false}
            yAxisLabel="$"
            yAxisSuffix=""
          />
        );
      case 'cases':
      case 'quotes':
        return (
          <BarChart
            data={data}
            width={CHART_WIDTH}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            yAxisLabel=""
            yAxisSuffix=""
            showValuesOnTopOfBars={true}
          />
        );
      case 'conversion':
        const conversionData = [
          { name: 'Converted', population: 65, color: '#4CAF50', legendFontColor: '#7F7F7F' },
          { name: 'Pending', population: 25, color: '#FF9800', legendFontColor: '#7F7F7F' },
          { name: 'Rejected', population: 10, color: '#F44336', legendFontColor: '#7F7F7F' },
        ];
        return (
          <PieChart
            data={conversionData}
            width={CHART_WIDTH}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Chart Type Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chartTypeSelector}
        contentContainerStyle={styles.chartTypeContent}
      >
        {[
          { type: 'revenue' as ChartType, label: 'Revenue', icon: 'cash' },
          { type: 'cases' as ChartType, label: 'Cases', icon: 'folder' },
          { type: 'quotes' as ChartType, label: 'Quotes', icon: 'document-text' },
          { type: 'conversion' as ChartType, label: 'Conversion', icon: 'trending-up' },
        ].map((item) => (
          <TouchableOpacity
            key={item.type}
            style={[
              styles.chartTypeButton,
              selectedChart === item.type && styles.chartTypeButtonActive,
            ]}
            onPress={() => setSelectedChart(item.type)}
          >
            <Ionicons
              name={item.icon as any}
              size={20}
              color={selectedChart === item.type ? '#fff' : theme.colors.primary}
            />
            <Text
              style={[
                styles.chartTypeText,
                selectedChart === item.type && styles.chartTypeTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Date Range Selector */}
      <View style={styles.dateRangeContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.dateRangeSelector}
          contentContainerStyle={styles.dateRangeContent}
        >
          {(['7d', '30d', '90d', 'custom'] as DateRange[]).map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.dateRangeButton,
                selectedRange === range && styles.dateRangeButtonActive,
              ]}
              onPress={() => handleRangeChange(range)}
            >
              <Text
                style={[
                  styles.dateRangeText,
                  selectedRange === range && styles.dateRangeTextActive,
                ]}
              >
                {range === 'custom' ? 'Custom' : range.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {selectedRange === 'custom' && (
          <View style={styles.customDateContainer}>
            <Text style={styles.customDateLabel}>
              {customStartDate ? format(customStartDate, 'MMM dd, yyyy') : 'Start Date'} -{' '}
              {customEndDate ? format(customEndDate, 'MMM dd, yyyy') : 'End Date'}
            </Text>
            <TouchableOpacity
              style={styles.customDateButton}
              onPress={() => {
                // In production, show date picker
                Alert.alert('Date Picker', 'Date picker will be implemented');
              }}
            >
              <Ionicons name="calendar" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Chart */}
      <View style={styles.chartContainer}>
        {renderChart()}
      </View>

      {/* Chart Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>
            {selectedChart === 'revenue' ? 'Total Revenue' : selectedChart === 'cases' ? 'Total Cases' : selectedChart === 'quotes' ? 'Total Quotes' : 'Conversion Rate'}
          </Text>
          <Text style={styles.summaryValue}>
            {selectedChart === 'revenue'
              ? `$${chartData.values.reduce((a, b) => a + b, 0).toLocaleString()}`
              : selectedChart === 'conversion'
              ? '65%'
              : chartData.values.reduce((a, b) => a + b, 0)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Average</Text>
          <Text style={styles.summaryValue}>
            {selectedChart === 'revenue'
              ? `$${Math.round(chartData.values.reduce((a, b) => a + b, 0) / chartData.values.length).toLocaleString()}`
              : selectedChart === 'conversion'
              ? '65%'
              : Math.round(chartData.values.reduce((a, b) => a + b, 0) / chartData.values.length)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Peak</Text>
          <Text style={styles.summaryValue}>
            {selectedChart === 'revenue'
              ? `$${Math.max(...chartData.values).toLocaleString()}`
              : selectedChart === 'conversion'
              ? '65%'
              : Math.max(...chartData.values)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
  },
  chartTypeSelector: {
    marginBottom: 16,
  },
  chartTypeContent: {
    gap: 8,
  },
  chartTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    gap: 6,
  },
  chartTypeButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  chartTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  chartTypeTextActive: {
    color: '#fff',
  },
  dateRangeContainer: {
    marginBottom: 16,
  },
  dateRangeSelector: {
    marginBottom: 8,
  },
  dateRangeContent: {
    gap: 8,
  },
  dateRangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  dateRangeButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  dateRangeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  dateRangeTextActive: {
    color: '#fff',
  },
  customDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    marginTop: 8,
  },
  customDateLabel: {
    fontSize: 14,
    color: '#666',
  },
  customDateButton: {
    padding: 4,
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  chart: {
    borderRadius: 16,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
