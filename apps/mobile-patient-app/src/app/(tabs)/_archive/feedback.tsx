/**
 * Patient App - Feedback Screen
 * Submit post-treatment feedback for completed cases
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { feedbackService, FeedbackRequest } from '@services/api/feedback';
import { casesService } from '@services/api/cases';
import { Ionicons } from '@expo/vector-icons';

export default function FeedbackScreen() {
  const router = useRouter();
  const { caseId } = useLocalSearchParams<{ id: string }>();
  const [selectedCaseId, setSelectedCaseId] = useState<string>(caseId || '');
  const [ratingHospital, setRatingHospital] = useState<number>(0);
  const [ratingService, setRatingService] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean>(true);
  const [consentToPublish, setConsentToPublish] = useState<boolean>(false);

  // Fetch cases for selection
  const { data: casesData } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
  });

  // Filter completed cases
  const completedCases = casesData?.cases?.filter(
    (caseItem: any) =>
      caseItem.status === 'COMPLETED' ||
      caseItem.status === 'CLOSED' ||
      caseItem.status === 'DISCHARGED'
  ) || [];

  const submitMutation = useMutation({
    mutationFn: (data: FeedbackRequest) => feedbackService.submit(data),
    onSuccess: () => {
      Alert.alert(
        'Thank You!',
        'Your feedback has been submitted successfully. We appreciate your input!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setRatingHospital(0);
              setRatingService(0);
              setComment('');
              setWouldRecommend(true);
              setConsentToPublish(false);
              router.back();
            },
          },
        ]
      );
    },
    onError: (error: any) => {
      Alert.alert(
        'Error',
        error.response?.data?.error || error.message || 'Failed to submit feedback'
      );
    },
  });

  const handleSubmit = () => {
    if (!selectedCaseId) {
      Alert.alert('Error', 'Please select a case');
      return;
    }

    if (ratingHospital === 0 || ratingService === 0) {
      Alert.alert('Error', 'Please provide ratings for both hospital and service');
      return;
    }

    if (ratingHospital < 1 || ratingHospital > 5 || ratingService < 1 || ratingService > 5) {
      Alert.alert('Error', 'Ratings must be between 1 and 5');
      return;
    }

    submitMutation.mutate({
      caseId: selectedCaseId,
      ratingHospital,
      ratingService,
      comment: comment.trim() || undefined,
      wouldRecommend,
      consentToPublish,
    });
  };

  const renderStarRating = (
    value: number,
    onValueChange: (value: number) => void,
    label: string
  ) => {
    return (
      <View style={styles.ratingContainer}>
        <Text style={styles.ratingLabel}>{label}</Text>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => onValueChange(star)}
              style={styles.starButton}
            >
              <Ionicons
                name={star <= value ? 'star' : 'star-outline'}
                size={32}
                color={star <= value ? '#FFD700' : '#ddd'}
              />
            </TouchableOpacity>
          ))}
        </View>
        {value > 0 && (
          <Text style={styles.ratingValue}>
            {value === 1
              ? 'Poor'
              : value === 2
              ? 'Fair'
              : value === 3
              ? 'Good'
              : value === 4
              ? 'Very Good'
              : 'Excellent'}
          </Text>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Post-Treatment Feedback</Text>
        <Text style={styles.subtitle}>
          Share your experience and help us improve our services
        </Text>
      </View>

      {/* Case Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Case</Text>
        {completedCases.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="folder-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No completed cases available</Text>
            <Text style={styles.emptySubtext}>
              Complete a treatment to provide feedback
            </Text>
          </View>
        ) : (
          <View style={styles.caseSelector}>
            {completedCases.map((caseItem: any) => (
              <TouchableOpacity
                key={caseItem.id}
                style={[
                  styles.caseOption,
                  selectedCaseId === caseItem.id && styles.caseOptionSelected,
                ]}
                onPress={() => setSelectedCaseId(caseItem.id)}
              >
                <View style={styles.caseOptionContent}>
                  <Ionicons
                    name={selectedCaseId === caseItem.id ? 'radio-button-on' : 'radio-button-off'}
                    size={24}
                    color={selectedCaseId === caseItem.id ? '#007AFF' : '#999'}
                  />
                  <View style={styles.caseInfo}>
                    <Text style={styles.caseTitle}>{caseItem.treatmentType || 'Treatment'}</Text>
                    {caseItem.hospital?.name && (
                      <Text style={styles.caseSubtitle}>{caseItem.hospital.name}</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Ratings */}
      {selectedCaseId && (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Ratings</Text>
            {renderStarRating(ratingHospital, setRatingHospital, 'Hospital Experience')}
            {renderStarRating(ratingService, setRatingService, 'Service Quality')}
          </View>

          {/* Comment */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Comments (Optional)</Text>
            <TextInput
              style={styles.commentInput}
              placeholder="Share your experience, suggestions, or any feedback..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={6}
              value={comment}
              onChangeText={setComment}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{comment.length}/500</Text>
          </View>

          {/* Options */}
          <View style={styles.section}>
            <View style={styles.optionRow}>
              <View style={styles.optionContent}>
                <Text style={styles.optionLabel}>Would you recommend us?</Text>
                <Text style={styles.optionDescription}>
                  Help others by sharing your recommendation
                </Text>
              </View>
              <Switch
                value={wouldRecommend}
                onValueChange={setWouldRecommend}
                trackColor={{ false: '#ddd', true: '#34C759' }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.optionRow}>
              <View style={styles.optionContent}>
                <Text style={styles.optionLabel}>Consent to publish</Text>
                <Text style={styles.optionDescription}>
                  Allow us to publish your feedback (anonymously)
                </Text>
              </View>
              <Switch
                value={consentToPublish}
                onValueChange={setConsentToPublish}
                trackColor={{ false: '#ddd', true: '#007AFF' }}
                thumbColor="#fff"
              />
            </View>
          </View>

          {/* Submit Button */}
          <View style={styles.submitContainer}>
            <TouchableOpacity
              style={[
                styles.submitButton,
                (ratingHospital === 0 || ratingService === 0 || submitMutation.isPending) &&
                  styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={ratingHospital === 0 || ratingService === 0 || submitMutation.isPending}
            >
              {submitMutation.isPending ? (
                <Text style={styles.submitButtonText}>Submitting...</Text>
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Submit Feedback</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Info Note */}
      <View style={styles.infoNote}>
        <Ionicons name="information-circle-outline" size={20} color="#007AFF" />
        <Text style={styles.infoText}>
          Your feedback helps us improve our services and assists other patients in making
          informed decisions.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  caseSelector: {
    gap: 12,
  },
  caseOption: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  caseOptionSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FD',
  },
  caseOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  caseInfo: {
    flex: 1,
  },
  caseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  caseSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  ratingContainer: {
    marginBottom: 24,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  starButton: {
    padding: 4,
  },
  ratingValue: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f9f9f9',
    minHeight: 120,
    maxHeight: 200,
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 8,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionContent: {
    flex: 1,
    marginRight: 16,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
  },
  submitContainer: {
    padding: 20,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  infoNote: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
