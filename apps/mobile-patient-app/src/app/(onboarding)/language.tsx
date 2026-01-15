/**
 * Patient App - Language Selection Screen
 * Allows users to select their preferred language
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@medical-tourism-project/mobile-shared';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
];

const PREFERRED_LANGUAGE_KEY = 'preferred_language';

export default function LanguageSelectionScreen() {
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const router = useRouter();

  const handleContinue = async () => {
    try {
      // Save selected language
      await AsyncStorage.setItem(PREFERRED_LANGUAGE_KEY, selectedLanguage);
      // Navigate to country selection
      router.push('/(onboarding)/country');
    } catch (error) {
      console.error('Error saving language preference:', error);
      router.push('/(onboarding)/country');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="language" size={48} color="#11766e" />
          <Text style={styles.title}>Select Your Language</Text>
          <Text style={styles.subtitle}>Choose your preferred language for the app</Text>
        </View>

        <View style={styles.languageList}>
          {LANGUAGES.map((language) => (
            <TouchableOpacity
              key={language.code}
              style={[
                styles.languageItem,
                selectedLanguage === language.code && styles.languageItemSelected,
              ]}
              onPress={() => setSelectedLanguage(language.code)}
            >
              <Text style={[
                styles.languageName,
                selectedLanguage === language.code && styles.languageNameSelected,
              ]}>
                {language.nativeName}
              </Text>
              <Text style={[
                styles.languageCode,
                selectedLanguage === language.code && styles.languageCodeSelected,
              ]}>
                {language.name}
              </Text>
              {selectedLanguage === language.code && (
                <Ionicons name="checkmark-circle" size={24} color="#11766e" style={styles.checkIcon} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Button
          title="Continue"
          onPress={handleContinue}
          style={styles.continueButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  languageList: {
    marginBottom: 30,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  languageItemSelected: {
    borderColor: '#11766e',
    backgroundColor: '#f0f9f8',
  },
  languageName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  languageNameSelected: {
    color: '#11766e',
  },
  languageCode: {
    fontSize: 14,
    color: '#666',
    marginRight: 12,
  },
  languageCodeSelected: {
    color: '#11766e',
  },
  checkIcon: {
    marginLeft: 8,
  },
  continueButton: {
    marginTop: 20,
  },
});
