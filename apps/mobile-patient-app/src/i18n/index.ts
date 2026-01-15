/**
 * i18n Configuration - Simplified for Debugging
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

const resources = {
  en: {
    translation: {
      common: { loading: 'Loading...', error: 'Error', success: 'Success' },
      dashboard: { title: 'Dashboard', welcome: 'Welcome' },
      journey: { title: 'Journey' }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    compatibilityJSON: 'v4',
    interpolation: { escapeValue: false },
    react: { useSuspense: false }
  } as any);

export default i18n;
