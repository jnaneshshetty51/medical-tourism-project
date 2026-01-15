/**
 * Patient App - Help Center Screen
 */

import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    id: '1',
    question: 'How do I create a medical case?',
    answer:
      'Go to the Cases tab and tap the "+" button. Fill in your medical information, upload any relevant documents, and submit. Our team will review and connect you with suitable hospitals.',
  },
  {
    id: '2',
    question: 'How long does it take to get quotes?',
    answer:
      'Typically, you will receive quotes from hospitals within 24-48 hours after submitting your case. You can track the status in the Quotes tab.',
  },
  {
    id: '3',
    question: 'How do I make a payment?',
    answer:
      'Navigate to the Payments tab, select the quote you want to pay for, and choose your preferred payment method. All payments are secure and encrypted.',
  },
  {
    id: '4',
    question: 'Can I reschedule an appointment?',
    answer:
      'Yes, you can reschedule appointments from the Appointments tab. Select the appointment and tap "Reschedule" to choose a new date and time.',
  },
  {
    id: '5',
    question: 'How do I upload documents?',
    answer:
      'You can upload documents from the Case Details screen or the Documents section. Tap the upload button and select files from your device.',
  },
  {
    id: '6',
    question: 'What if I need to cancel my treatment?',
    answer:
      'Contact our support team immediately. Cancellation policies vary by hospital and may depend on how close you are to your treatment date.',
  },
];

const supportOptions = [
  {
    id: 'email',
    title: 'Email Support',
    description: 'Get help via email',
    icon: 'mail',
    action: () => Linking.openURL('mailto:support@medicaltourism.com'),
  },
  {
    id: 'phone',
    title: 'Phone Support',
    description: 'Call us 24/7',
    icon: 'call',
    action: () => Linking.openURL('tel:+1234567890'),
  },
  {
    id: 'chat',
    title: 'Live Chat',
    description: 'Chat with our team',
    icon: 'chatbubbles',
    action: () => Alert.alert('Live Chat', 'Live chat feature coming soon!'),
  },
];

export default function HelpScreen() {
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Help Center</Text>
        <Text style={styles.subtitle}>We're here to help you</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Support</Text>
        <View style={styles.supportGrid}>
          {supportOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={styles.supportCard}
              onPress={option.action}
            >
              <View style={styles.supportIconContainer}>
                <Ionicons name={option.icon as any} size={32} color="#007AFF" />
              </View>
              <Text style={styles.supportTitle}>{option.title}</Text>
              <Text style={styles.supportDescription}>{option.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        {faqs.map((faq) => (
          <TouchableOpacity
            key={faq.id}
            style={styles.faqItem}
            onPress={() => toggleFAQ(faq.id)}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQuestion}>{faq.question}</Text>
              <Ionicons
                name={expandedFAQ === faq.id ? 'chevron-up' : 'chevron-down'}
                size={20}
                color="#666"
              />
            </View>
            {expandedFAQ === faq.id && (
              <Text style={styles.faqAnswer}>{faq.answer}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resources</Text>
        <TouchableOpacity
          style={styles.resourceItem}
          onPress={() => Linking.openURL('https://example.com/guide')}
        >
          <Ionicons name="book" size={24} color="#007AFF" />
          <Text style={styles.resourceText}>User Guide</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.resourceItem}
          onPress={() => Linking.openURL('https://example.com/video-tutorials')}
        >
          <Ionicons name="videocam" size={24} color="#007AFF" />
          <Text style={styles.resourceText}>Video Tutorials</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.resourceItem}
          onPress={() => Linking.openURL('https://example.com/terms')}
        >
          <Ionicons name="document-text" size={24} color="#007AFF" />
          <Text style={styles.resourceText}>Terms of Service</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.resourceItem}
          onPress={() => Linking.openURL('https://example.com/privacy')}
        >
          <Ionicons name="lock-closed" size={24} color="#007AFF" />
          <Text style={styles.resourceText}>Privacy Policy</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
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
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  supportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  supportCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  supportIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  supportDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  faqItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 12,
  },
  faqAnswer: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resourceText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
});
