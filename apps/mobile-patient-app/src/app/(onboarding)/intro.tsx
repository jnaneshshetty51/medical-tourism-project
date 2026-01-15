/**
 * Patient App - Intro Slides Screen
 * Shows value proposition slides for medical tourism
 */

import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const HAS_SEEN_ONBOARDING_KEY = 'has_seen_onboarding';

const onboardingSteps = [
  {
    id: 1,
    title: 'Medical Tourism Value',
    description: 'Access world-class healthcare at affordable prices. Experience top-quality medical treatments while exploring new destinations.',
    icon: 'medical',
    color: '#11766e',
  },
  {
    id: 2,
    title: 'Safety & Quality',
    description: 'All our partner hospitals are internationally accredited. Your safety and well-being are our top priorities.',
    icon: 'shield-checkmark',
    color: '#34C759',
  },
  {
    id: 3,
    title: 'World-Class Hospitals',
    description: 'Connect with leading hospitals and medical facilities worldwide. Get the best care from renowned healthcare providers.',
    icon: 'business',
    color: '#007AFF',
  },
  {
    id: 4,
    title: 'Expert Doctors',
    description: 'Consult with experienced and qualified doctors. Get second opinions and expert medical advice from specialists.',
    icon: 'people',
    color: '#FF9500',
  },
];

export default function IntroScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const router = useRouter();

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const step = Math.round(scrollPosition / width);
    setCurrentStep(step);
  };

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      const nextStep = currentStep + 1;
      scrollViewRef.current?.scrollTo({
        x: nextStep * width,
        animated: true,
      });
      setCurrentStep(nextStep);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = async () => {
    await markOnboardingComplete();
    handleGetStarted();
  };

  const handleGetStarted = async () => {
    await markOnboardingComplete();
    router.replace('/(onboarding)/entry');
  };

  const markOnboardingComplete = async () => {
    try {
      await AsyncStorage.setItem(HAS_SEEN_ONBOARDING_KEY, 'true');
    } catch (error) {
      console.error('Error marking onboarding complete:', error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {onboardingSteps.map((step) => (
          <View key={step.id} style={[styles.slide, { width }]}>
            <View style={styles.content}>
              <View style={[styles.iconContainer, { backgroundColor: `${step.color}20` }]}>
                <Ionicons name={step.icon as any} size={80} color={step.color} />
              </View>
              <Text style={styles.title}>{step.title}</Text>
              <Text style={styles.description}>{step.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.indicatorContainer}>
          {onboardingSteps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === currentStep && styles.activeIndicator,
              ]}
            />
          ))}
        </View>

        <View style={styles.buttonContainer}>
          {currentStep < onboardingSteps.length - 1 ? (
            <>
              <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>
              <Button
                title="Next"
                onPress={handleNext}
                style={styles.nextButton}
              />
            </>
          ) : (
            <Button
              title="Get Started"
              onPress={handleGetStarted}
              style={styles.getStartedButton}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
  },
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
    marginHorizontal: 4,
  },
  activeIndicator: {
    width: 24,
    backgroundColor: '#11766e',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipButton: {
    padding: 16,
  },
  skipText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    marginLeft: 16,
  },
  getStartedButton: {
    width: '100%',
  },
});
