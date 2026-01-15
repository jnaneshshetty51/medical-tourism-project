/**
 * Reusable Bar Chart Component for Admin App
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';

interface BarChartData {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarChartData[];
  height?: number;
  color?: string;
  showValues?: boolean;
  maxValue?: number;
}

export const BarChart = ({ 
  data, 
  height = 200, 
  color = colors.primary.DEFAULT,
  showValues = true,
  maxValue: providedMaxValue
}: BarChartProps) => {
  const maxValue = providedMaxValue || Math.max(...data.map(d => d.value), 1);
  const hasData = data.length > 0 && maxValue > 0;
  
  if (!hasData) {
    return (
      <View style={[styles.container, { height }]}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { height }]}>
      {data.map((item, index) => {
        const barHeight = (item.value / maxValue) * 100;
        return (
          <View key={index} style={styles.barWrapper}>
            <View style={styles.barContainer}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${barHeight}%`,
                    backgroundColor: color,
                    minHeight: item.value > 0 ? 4 : 0,
                  },
                ]}
              />
              {showValues && item.value > 0 && (
                <View style={styles.valueLabel}>
                  <Text style={styles.valueText}>{item.value}</Text>
                </View>
              )}
            </View>
            <Text style={styles.chartLabel} numberOfLines={1}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  barContainer: {
    flex: 1,
    width: '80%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    position: 'relative',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  valueLabel: {
    position: 'absolute',
    top: -20,
    alignItems: 'center',
  },
  valueText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  chartLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
