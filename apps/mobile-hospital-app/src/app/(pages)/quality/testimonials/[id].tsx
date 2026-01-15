/**
 * Hospital App - Testimonial Detail Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { qualityService } from '../../../../services/api/quality';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function TestimonialDetailScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [responseText, setResponseText] = useState('');
  const [showResponseInput, setShowResponseInput] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['hospital-testimonial', id],
    queryFn: () => qualityService.getTestimonialById(id!),
    enabled: !!id,
  });

  const testimonial = data?.testimonial;

  const updateMutation = useMutation({
    mutationFn: (data: any) => qualityService.updateTestimonial(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-testimonial', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-testimonials'] });
      Alert.alert('Success', 'Testimonial updated successfully');
      setShowResponseInput(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update testimonial');
    },
  });

  const handleApprove = () => {
    Alert.alert(
      'Approve Testimonial',
      'Are you sure you want to approve and publish this testimonial?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: () => {
            updateMutation.mutate({ status: 'PUBLISHED', isVerified: true });
          },
        },
      ]
    );
  };

  const handleReject = () => {
    Alert.alert(
      'Reject Testimonial',
      'Are you sure you want to reject this testimonial?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            updateMutation.mutate({ status: 'REJECTED' });
          },
        },
      ]
    );
  };

  const handleToggleFeatured = () => {
    updateMutation.mutate({ isFeatured: !testimonial?.isFeatured });
  };

  const handleSubmitResponse = () => {
    if (!responseText.trim()) {
      Alert.alert('Error', 'Please enter a response');
      return;
    }
    updateMutation.mutate({ hospitalResponse: responseText });
    setResponseText('');
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loading}>Loading testimonial...</Text>
      </View>
    );
  }

  if (error || !testimonial) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading testimonial</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Testimonial Details</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Patient Information */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Patient Information</Text>
        </View>
        <Text style={styles.patientName}>{testimonial.patientName}</Text>
        {testimonial.patientCountry && (
          <View style={styles.infoRow}>
            <Ionicons name="location" size={18} color={colors.text.secondary} />
            <Text style={styles.infoText}>{testimonial.patientCountry}</Text>
          </View>
        )}
        {testimonial.patientAge && (
          <View style={styles.infoRow}>
            <Ionicons name="person" size={18} color={colors.text.secondary} />
            <Text style={styles.infoText}>{testimonial.patientAge} years old</Text>
          </View>
        )}
      </View>

      {/* Rating */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rating</Text>
        <View style={styles.ratingContainer}>
          <View style={styles.rating}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={star <= testimonial.rating ? 'star' : 'star-outline'}
                size={32}
                color={star <= testimonial.rating ? colors.secondary.DEFAULT : colors.gray[300]}
              />
            ))}
          </View>
          <Text style={styles.ratingValue}>{testimonial.rating.toFixed(1)} / 5.0</Text>
        </View>
      </View>

      {/* Testimonial Content */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Testimonial</Text>
        {testimonial.title && (
          <Text style={styles.title}>{testimonial.title}</Text>
        )}
        <Text style={styles.content}>{testimonial.content}</Text>
        {testimonial.treatmentType && (
          <View style={styles.treatmentInfo}>
            <Ionicons name="medical" size={18} color={colors.primary.DEFAULT} />
            <Text style={styles.treatmentText}>{testimonial.treatmentType}</Text>
          </View>
        )}
        {testimonial.treatmentDate && (
          <View style={styles.treatmentInfo}>
            <Ionicons name="calendar" size={18} color={colors.primary.DEFAULT} />
            <Text style={styles.treatmentText}>Treatment Date: {formatDate(testimonial.treatmentDate)}</Text>
          </View>
        )}
      </View>

      {/* Photos */}
      {testimonial.photos && testimonial.photos.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {testimonial.photos.map((photo: string, index: number) => (
              <View key={index} style={styles.photoPlaceholder}>
                <Ionicons name="image" size={48} color={colors.gray[300]} />
                <Text style={styles.photoText}>Photo {index + 1}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Status & Verification */}
      <View style={styles.section}>
        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, {
            backgroundColor:
              testimonial.status === 'PUBLISHED' ? colors.status.success :
              testimonial.status === 'REJECTED' ? colors.status.error :
              testimonial.status === 'APPROVED' ? colors.primary.DEFAULT :
              colors.status.warning
          }]}>
            <Text style={styles.statusText}>{testimonial.status}</Text>
          </View>
          {testimonial.isVerified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={18} color={colors.status.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}
          {testimonial.isFeatured && (
            <View style={styles.featuredBadge}>
              <Ionicons name="star" size={18} color={colors.secondary.DEFAULT} />
              <Text style={styles.featuredText}>Featured</Text>
            </View>
          )}
        </View>
        <View style={styles.metricsRow}>
          <View style={styles.metric}>
            <Ionicons name="eye" size={18} color={colors.text.secondary} />
            <Text style={styles.metricText}>{testimonial.viewCount} views</Text>
          </View>
          <View style={styles.metric}>
            <Ionicons name="thumbs-up" size={18} color={colors.text.secondary} />
            <Text style={styles.metricText}>{testimonial.helpfulCount} helpful</Text>
          </View>
        </View>
      </View>

      {/* Hospital Response */}
      {(testimonial.hospitalResponse || testimonial.notes) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hospital Response</Text>
          <View style={styles.responseContainer}>
            <Text style={styles.responseText}>{testimonial.hospitalResponse || testimonial.notes}</Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        {testimonial.status === 'PENDING' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={handleApprove}
              disabled={updateMutation.isPending}
            >
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.actionButtonText}>Approve & Publish</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={handleReject}
              disabled={updateMutation.isPending}
            >
              <Ionicons name="close-circle" size={24} color="#fff" />
              <Text style={styles.actionButtonText}>Reject</Text>
            </TouchableOpacity>
          </>
        )}
        
        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={handleToggleFeatured}
          disabled={updateMutation.isPending}
        >
          <Ionicons
            name={testimonial.isFeatured ? 'star' : 'star-outline'}
            size={24}
            color={colors.primary.DEFAULT}
          />
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
            {testimonial.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
          </Text>
        </TouchableOpacity>

        {!testimonial.hospitalResponse && !testimonial.notes && (
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => setShowResponseInput(!showResponseInput)}
          >
            <Ionicons name="chatbubble-outline" size={24} color={colors.primary.DEFAULT} />
            <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>
              {showResponseInput ? 'Cancel Response' : 'Add Response'}
            </Text>
          </TouchableOpacity>
        )}

        {showResponseInput && (
          <View style={styles.responseInputContainer}>
            <TextInput
              style={styles.responseInput}
              placeholder="Write a response to this testimonial..."
              value={responseText}
              onChangeText={setResponseText}
              multiline
              numberOfLines={4}
            />
            <TouchableOpacity
              style={[styles.actionButton, styles.submitButton]}
              onPress={handleSubmitResponse}
              disabled={updateMutation.isPending || !responseText.trim()}
            >
              <Text style={styles.actionButtonText}>Submit Response</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Metadata */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.metadataRow}>
          <Text style={styles.metadataLabel}>Created:</Text>
          <Text style={styles.metadataValue}>{formatDate(testimonial.createdAt)}</Text>
        </View>
        {testimonial.publishedAt && (
          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>Published:</Text>
            <Text style={styles.metadataValue}>{formatDate(testimonial.publishedAt)}</Text>
          </View>
        )}
      </View>
    </ScrollView>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.md,
    padding: spacing.xl,
    marginHorizontal: spacing.base,
    borderRadius: 16,
    ...shadows.sm,
  },
  sectionHeader: {
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  patientName: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  ratingContainer: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  rating: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  ratingValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  content: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.base,
    marginBottom: spacing.base,
  },
  treatmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.primary.subtle,
    borderRadius: 8,
  },
  treatmentText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  photoText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  statusBadge: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.status.success + '20',
    borderRadius: 16,
  },
  verifiedText: {
    fontSize: typography.fontSize.sm,
    color: colors.status.success,
    fontWeight: typography.fontWeight.medium,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.secondary.light + '20',
    borderRadius: 16,
  },
  featuredText: {
    fontSize: typography.fontSize.sm,
    color: colors.secondary.dark,
    fontWeight: typography.fontWeight.medium,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metricText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  responseContainer: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginTop: spacing.sm,
  },
  responseText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.base,
  },
  actionsSection: {
    padding: spacing.base,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  approveButton: {
    backgroundColor: colors.status.success,
  },
  rejectButton: {
    backgroundColor: colors.status.error,
  },
  secondaryButton: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  submitButton: {
    backgroundColor: colors.primary.DEFAULT,
    marginTop: spacing.base,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  secondaryButtonText: {
    color: colors.primary.DEFAULT,
  },
  responseInputContainer: {
    marginTop: spacing.base,
  },
  responseInput: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  metadataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  metadataLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  metadataValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.base,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
  },
  backButton: {
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
