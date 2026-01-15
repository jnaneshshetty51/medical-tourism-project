/**
 * Reusable Pie Chart Component
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';

interface PieChartData {
  label: string;
  value: number;
  color?: string;
}

interface PieChartProps {
  data: PieChartData[];
  size?: number;
  showLegend?: boolean;
}

export const PieChart = ({ 
  data, 
  size = 200,
  showLegend = true
}: PieChartProps) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const hasData = data.length > 0 && total > 0;
  
  if (!hasData) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  // Generate colors if not provided
  const defaultColors = [
    colors.primary.DEFAULT,
    colors.secondary.DEFAULT,
    colors.status.success,
    colors.status.warning,
    colors.status.error,
    '#9B59B6',
    '#3498DB',
    '#E67E22',
  ];

  const chartData = data.map((item, index) => ({
    ...item,
    color: item.color || defaultColors[index % defaultColors.length],
    percentage: (item.value / total) * 100,
    startAngle: data.slice(0, index).reduce((sum, d) => sum + (d.value / total) * 360, 0),
  }));

  return (
    <View style={styles.container}>
      <View style={[styles.chart, { width: size, height: size }]}>
        {chartData.map((item, index) => {
          if (item.value === 0) return null;
          
          const angle = (item.value / total) * 360;
          const radius = size / 2;
          
          // Calculate arc path (simplified - using View with border radius)
          return (
            <View
              key={index}
              style={[
                styles.segment,
                {
                  width: radius,
                  height: radius,
                  backgroundColor: item.color,
                  transform: [{ rotate: `${item.startAngle}deg` }],
                },
              ]}
            />
          );
        })}
        <View style={styles.center}>
          <Text style={styles.centerText}>{total}</Text>
          <Text style={styles.centerLabel}>Total</Text>
        </View>
      </View>
      
      {showLegend && (
        <View style={styles.legend}>
          {chartData.map((item, index) => (
            <View key={index} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: item.color }]} />
              <Text style={styles.legendLabel}>{item.label}</Text>
              <Text style={styles.legendValue}>
                {item.value} ({item.percentage.toFixed(1)}%)
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: spacing.base,
  },
  chart: {
    borderRadius: 1000,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  segment: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  centerLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  legend: {
    marginTop: spacing.base,
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendLabel: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  legendValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
