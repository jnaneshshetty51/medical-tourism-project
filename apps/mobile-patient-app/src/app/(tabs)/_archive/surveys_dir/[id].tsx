/**
 * Patient App - Survey Details Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surveysService } from '@services/api/surveys';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@medical-tourism-project/mobile-shared';
import { useState } from 'react';

export default function SurveyDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [npsScore, setNpsScore] = useState<number | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-survey', id],
    queryFn: () => surveysService.getById(id!),
  });

  const submitMutation = useMutation({
    mutationFn: (responses: Array<{ questionId: string; answer: any }>) =>
      surveysService.submit(id!, responses),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-survey', id] });
      queryClient.invalidateQueries({ queryKey: ['patient-surveys'] });
      Alert.alert('Success', 'Survey submitted successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to submit survey');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleSubmit = () => {
    const survey = data?.survey;
    if (!survey) return;

    const responseArray: Array<{ questionId: string; answer: any }> = [];

    // Add question responses
    survey.questions?.forEach((question: any) => {
      if (responses[question.id]) {
        responseArray.push({
          questionId: question.id,
          answer: responses[question.id],
        });
      }
    });

    // Add NPS score if available
    if (survey.template?.hasNPS && npsScore !== null) {
      // Find NPS question or add it
      const npsQuestion = survey.questions?.find((q: any) => q.type === 'NPS');
      if (npsQuestion) {
        responseArray.push({
          questionId: npsQuestion.id,
          answer: npsScore,
        });
      }
    }

    if (responseArray.length === 0) {
      Alert.alert('Validation Error', 'Please answer at least one question');
      return;
    }

    submitMutation.mutate(responseArray);
  };

  const renderQuestion = (question: any) => {
    const questionId = question.id;
    const currentAnswer = responses[questionId];

    switch (question.type) {
      case 'TEXT':
      case 'SHORT_TEXT':
        return (
          <View key={questionId} style={styles.questionContainer}>
            <Text style={styles.questionText}>{question.text}</Text>
            {question.description && (
              <Text style={styles.questionDescription}>{question.description}</Text>
            )}
            <TextInput
              style={styles.textInput}
              placeholder="Enter your answer"
              value={currentAnswer || ''}
              onChangeText={(text) => setResponses({ ...responses, [questionId]: text })}
              multiline={question.type === 'TEXT'}
              numberOfLines={question.type === 'TEXT' ? 4 : 1}
            />
          </View>
        );

      case 'RATING':
        return (
          <View key={questionId} style={styles.questionContainer}>
            <Text style={styles.questionText}>{question.text}</Text>
            {question.description && (
              <Text style={styles.questionDescription}>{question.description}</Text>
            )}
            <View style={styles.ratingContainer}>
              {[1, 2, 3, 4, 5].map((rating) => (
                <TouchableOpacity
                  key={rating}
                  style={[
                    styles.ratingButton,
                    currentAnswer === rating && styles.ratingButtonActive,
                  ]}
                  onPress={() => setResponses({ ...responses, [questionId]: rating })}
                >
                  <Ionicons
                    name="star"
                    size={32}
                    color={currentAnswer === rating ? '#FFD700' : '#ccc'}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'YES_NO':
        return (
          <View key={questionId} style={styles.questionContainer}>
            <Text style={styles.questionText}>{question.text}</Text>
            {question.description && (
              <Text style={styles.questionDescription}>{question.description}</Text>
            )}
            <View style={styles.yesNoContainer}>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  currentAnswer === true && styles.yesNoButtonActive,
                ]}
                onPress={() => setResponses({ ...responses, [questionId]: true })}
              >
                <Text
                  style={[
                    styles.yesNoText,
                    currentAnswer === true && styles.yesNoTextActive,
                  ]}
                >
                  Yes
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  currentAnswer === false && styles.yesNoButtonActive,
                ]}
                onPress={() => setResponses({ ...responses, [questionId]: false })}
              >
                <Text
                  style={[
                    styles.yesNoText,
                    currentAnswer === false && styles.yesNoTextActive,
                  ]}
                >
                  No
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'NPS':
        return (
          <View key={questionId} style={styles.questionContainer}>
            <Text style={styles.questionText}>{question.text || survey.template?.npsQuestion}</Text>
            {question.description && (
              <Text style={styles.questionDescription}>{question.description}</Text>
            )}
            <View style={styles.npsContainer}>
              <Text style={styles.npsLabel}>Not Likely</Text>
              <View style={styles.npsButtons}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <TouchableOpacity
                    key={score}
                    style={[
                      styles.npsButton,
                      npsScore === score && styles.npsButtonActive,
                    ]}
                    onPress={() => setNpsScore(score)}
                  >
                    <Text
                      style={[
                        styles.npsButtonText,
                        npsScore === score && styles.npsButtonTextActive,
                      ]}
                    >
                      {score}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.npsLabel}>Very Likely</Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading survey...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading survey</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const survey = data.survey;
  const isCompleted = survey.responses && survey.responses.length > 0;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{survey.template?.name || survey.surveyType}</Text>
        {survey.template?.description && (
          <Text style={styles.description}>{survey.template.description}</Text>
        )}
        {isCompleted && (
          <View style={[styles.statusBadge, { backgroundColor: '#34C759' }]}>
            <Text style={styles.statusText}>Completed</Text>
          </View>
        )}
      </View>

      {survey.case && (
        <View style={styles.infoSection}>
          <Text style={styles.infoLabel}>Case:</Text>
          <Text style={styles.infoValue}>{survey.case.treatmentType}</Text>
        </View>
      )}

      {survey.hospital && (
        <View style={styles.infoSection}>
          <Text style={styles.infoLabel}>Hospital:</Text>
          <Text style={styles.infoValue}>{survey.hospital.name}</Text>
        </View>
      )}

      {isCompleted ? (
        <View style={styles.completedSection}>
          <Ionicons name="checkmark-circle" size={64} color="#34C759" />
          <Text style={styles.completedText}>You have already completed this survey</Text>
          <Text style={styles.completedDate}>
            Completed on {new Date(survey.respondedAt || survey.createdAt).toLocaleDateString()}
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.questionsSection}>
            <Text style={styles.sectionTitle}>Questions</Text>
            {survey.questions?.map((question: any) => renderQuestion(question))}
          </View>

          {survey.template?.hasNPS && !survey.questions?.find((q: any) => q.type === 'NPS') && (
            <View style={styles.questionsSection}>
              <Text style={styles.sectionTitle}>Net Promoter Score</Text>
              <View style={styles.questionContainer}>
                <Text style={styles.questionText}>
                  {survey.template.npsQuestion || 'How likely are you to recommend us to a friend or colleague?'}
                </Text>
                <View style={styles.npsContainer}>
                  <Text style={styles.npsLabel}>Not Likely</Text>
                  <View style={styles.npsButtons}>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                      <TouchableOpacity
                        key={score}
                        style={[
                          styles.npsButton,
                          npsScore === score && styles.npsButtonActive,
                        ]}
                        onPress={() => setNpsScore(score)}
                      >
                        <Text
                          style={[
                            styles.npsButtonText,
                            npsScore === score && styles.npsButtonTextActive,
                          ]}
                        >
                          {score}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={styles.npsLabel}>Very Likely</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.actions}>
            <Button
              title="Submit Survey"
              onPress={handleSubmit}
              variant="primary"
              disabled={submitMutation.isPending}
            />
            {submitMutation.isPending && (
              <Text style={styles.submittingText}>Submitting...</Text>
            )}
          </View>
        </>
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
    marginBottom: 8,
    color: '#333',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    marginRight: 8,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  questionsSection: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  questionContainer: {
    marginBottom: 24,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  questionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#fff',
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  ratingButton: {
    padding: 4,
  },
  ratingButtonActive: {
    // Active state handled by icon color
  },
  yesNoContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  yesNoButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  yesNoButtonActive: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FD',
  },
  yesNoText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  yesNoTextActive: {
    color: '#007AFF',
  },
  npsContainer: {
    alignItems: 'center',
  },
  npsLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  npsButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 8,
  },
  npsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  npsButtonActive: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FD',
  },
  npsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  npsButtonTextActive: {
    color: '#007AFF',
  },
  completedSection: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#fff',
    marginTop: 12,
  },
  completedText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  completedDate: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    padding: 20,
  },
  submittingText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
  error: {
    color: '#ff3b30',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
