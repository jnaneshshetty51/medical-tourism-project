/**
 * Patient App - Request Appointment Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from '@services/api/appointments';
import { casesService } from '@services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@medical-tourism-project/mobile-shared';
import { useState } from 'react';

export default function RequestAppointmentScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: casesData } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
  });

  const [selectedCase, setSelectedCase] = useState(caseId || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('09:00');
  const [notes, setNotes] = useState('');

  const createMutation = useMutation({
    mutationFn: (data: any) => appointmentsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
      Alert.alert('Success', 'Appointment request submitted', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to request appointment');
    },
  });

  const handleSubmit = () => {
    if (!selectedCase) {
      Alert.alert('Error', 'Please select a case');
      return;
    }
    if (!selectedDate) {
      Alert.alert('Error', 'Please select a date');
      return;
    }

    // Combine date and time
    const appointmentDate = new Date(`${selectedDate}T${selectedTime}:00`);

    createMutation.mutate({
      caseId: selectedCase,
      date: appointmentDate.toISOString(),
      time: selectedTime,
      notes: notes.trim() || undefined,
    });
  };

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00',
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Request Appointment</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Case</Text>
        {casesData?.cases.map((caseItem: any) => (
          <TouchableOpacity
            key={caseItem.id}
            style={[
              styles.caseOption,
              selectedCase === caseItem.id && styles.caseOptionSelected,
            ]}
            onPress={() => setSelectedCase(caseItem.id)}
          >
            <Text
              style={[
                styles.caseOptionText,
                selectedCase === caseItem.id && styles.caseOptionTextSelected,
              ]}
            >
              {caseItem.treatmentType || caseItem.caseReference}
            </Text>
            {selectedCase === caseItem.id && (
              <Ionicons name="checkmark-circle" size={24} color="#007AFF" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Date</Text>
        <Input
          label="Date (YYYY-MM-DD)"
          value={selectedDate}
          onChangeText={setSelectedDate}
          placeholder="2024-01-15"
          keyboardType="default"
        />
        <Text style={styles.hintText}>Format: YYYY-MM-DD (e.g., 2024-01-15)</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Time</Text>
        <View style={styles.timeSlots}>
          {timeSlots.map((time) => (
            <TouchableOpacity
              key={time}
              style={[
                styles.timeSlot,
                selectedTime === time && styles.timeSlotSelected,
              ]}
              onPress={() => setSelectedTime(time)}
            >
              <Text
                style={[
                  styles.timeSlotText,
                  selectedTime === time && styles.timeSlotTextSelected,
                ]}
              >
                {time}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            !selectedCase && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!selectedCase || createMutation.isPending}
        >
          <Text style={styles.submitButtonText}>
            {createMutation.isPending ? 'Submitting...' : 'Request Appointment'}
          </Text>
        </TouchableOpacity>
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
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
  caseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    marginBottom: 12,
  },
  caseOptionSelected: {
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  caseOptionText: {
    fontSize: 16,
    color: '#333',
  },
  caseOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    gap: 12,
  },
  dateButtonText: {
    fontSize: 16,
    color: '#333',
  },
  timeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  timeSlotSelected: {
    backgroundColor: '#007AFF',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#333',
  },
  timeSlotTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  actions: {
    padding: 20,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ddd',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  hintText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
});
