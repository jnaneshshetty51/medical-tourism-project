/**
 * Skeleton Loader Components
 * Provides loading placeholders for better UX
 */

import React from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 4, style }: SkeletonProps) {
  const animatedValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: '#e0e0e0',
          opacity,
        },
        style,
      ]}
    />
  );
}

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Skeleton width={40} height={40} borderRadius={20} />
        <View style={styles.cardHeaderText}>
          <Skeleton width={150} height={16} style={styles.marginBottom} />
          <Skeleton width={100} height={14} />
        </View>
      </View>
      <Skeleton width="100%" height={12} style={styles.marginBottom} />
      <Skeleton width="80%" height={12} />
    </View>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </View>
  );
}

export function SkeletonCaseCard() {
  return (
    <View style={styles.caseCard}>
      <View style={styles.caseCardHeader}>
        <Skeleton width={120} height={18} style={styles.marginBottom} />
        <Skeleton width={60} height={16} borderRadius={12} />
      </View>
      <Skeleton width={200} height={16} style={styles.marginBottom} />
      <View style={styles.caseCardMeta}>
        <Skeleton width={80} height={14} />
        <Skeleton width={100} height={14} />
      </View>
    </View>
  );
}

export function SkeletonMessageBubble() {
  return (
    <View style={styles.messageBubble}>
      <Skeleton width={60} height={12} style={styles.marginBottom} />
      <Skeleton width="100%" height={16} style={styles.marginBottom} />
      <Skeleton width="70%" height={16} />
    </View>
  );
}

export function SkeletonAppointmentCard() {
  return (
    <View style={styles.appointmentCard}>
      <View style={styles.appointmentHeader}>
        <Skeleton width={40} height={40} borderRadius={20} />
        <View style={styles.appointmentInfo}>
          <Skeleton width={150} height={18} style={styles.marginBottom} />
          <Skeleton width={120} height={14} />
        </View>
        <Skeleton width={60} height={16} borderRadius={12} />
      </View>
      <View style={styles.appointmentDetails}>
        <Skeleton width={180} height={14} style={styles.marginBottom} />
        <Skeleton width={100} height={14} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  marginBottom: {
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  cardHeaderText: {
    flex: 1,
  },
  caseCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  caseCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  caseCardMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  messageBubble: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
    maxWidth: '75%',
  },
  appointmentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentDetails: {
    gap: 8,
  },
});
