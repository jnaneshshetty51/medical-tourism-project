/**
 * Reusable Line Chart Component
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';

interface LineChartData {
  label: string;
  value: number;
}

interface LineChartProps {
  data: LineChartData[];
  height?: number;
  color?: string;
  showValues?: boolean;
  showDots?: boolean;
  maxValue?: number;
}

export const LineChart = ({ 
  data, 
  height = 200, 
  color = colors.primary.DEFAULT,
  showValues = true,
  showDots = true,
  maxValue: providedMaxValue
}: LineChartProps) => {
  const maxValue = providedMaxValue || Math.max(...data.map(d => d.value), 1);
  const hasData = data.length > 0 && maxValue > 0;
  const chartHeight = height - 60; // Reserve space for labels
  
  if (!hasData) {
    return (
      <View style={[styles.container, { height }]}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  // Calculate positions for points
  const points = data.map((item, index) => {
    const yPosition = chartHeight - (item.value / maxValue) * chartHeight;
    const xPosition = (index / (data.length - 1 || 1)) * 100;
    return {
      x: xPosition,
      y: yPosition,
      value: item.value,
      label: item.label,
    };
  });

  // Calculate line segments between points
  const segments: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    length: number;
    angle: number;
  }> = [];
  
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    
    segments.push({
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      length,
      angle,
    });
  }
  
  return (
    <View style={[styles.container, { height }]}>
      <View style={[styles.chart, { height: chartHeight }]}>
        {/* Grid lines */}
        <View style={styles.gridContainer}>
          {[0, 25, 50, 75, 100].map((percent) => (
            <View
              key={percent}
              style={[
                styles.gridLine,
                { top: `${percent}%` },
              ]}
            />
          ))}
        </View>
        
        {/* Line segments */}
        {segments.map((segment, index) => {
          const segmentWidth = (100 / (data.length - 1 || 1));
          return (
            <View
              key={index}
              style={[
                styles.segment,
                {
                  left: `${segment.x1}%` as any,
                  top: segment.y1,
                  width: (segmentWidth + '%') as any,
                  transform: [{ rotate: `${segment.angle}deg` }],
                },
              ]}
            />
          );
        })}
        
        {/* Data points */}
        {showDots && points.map((point, index) => (
          <View
            key={index}
            style={[
              styles.point,
              {
                left: `${point.x}%`,
                top: point.y - 4,
                backgroundColor: color,
              },
            ]}
          >
            {showValues && (
              <View style={styles.pointValue}>
                <Text style={styles.pointValueText}>{point.value.toFixed(1)}</Text>
              </View>
            )}
          </View>
        ))}
      </View>
      
      {/* Labels */}
      <View style={styles.labels}>
        {data.map((item, index) => (
          <Text key={index} style={styles.label} numberOfLines={1}>
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  chart: {
    position: 'relative',
    marginBottom: spacing.base,
  },
  gridContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.border.light,
    opacity: 0.3,
  },
  segment: {
    position: 'absolute',
    height: 2,
    backgroundColor: colors.primary.DEFAULT,
    transformOrigin: 'left center',
  },
  point: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: -4,
  },
  pointValue: {
    position: 'absolute',
    bottom: 12,
    left: -20,
    width: 40,
    alignItems: 'center',
  },
  pointValueText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.xs,
  },
  label: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    flex: 1,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
