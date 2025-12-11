'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface LanguageContextType {
  locale: string;
  setLocale: (locale: string) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
  currency: string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧', rtl: false, currency: 'USD' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', rtl: false, currency: 'INR' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', rtl: true, currency: 'AED' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺', rtl: false, currency: 'RUB' },
  { code: 'es', name: 'Español', flag: '🇪🇸', rtl: false, currency: 'EUR' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', rtl: false, currency: 'EUR' },
];

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState('en');
  const [translations, setTranslations] = useState<Record<string, any>>({});
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr');
  const [currency, setCurrency] = useState('USD');
  const [isInitialized, setIsInitialized] = useState(false);

  // Auto-detect language on first visit (client-side only)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const savedLocale = localStorage.getItem('preferred-language');
    
    if (savedLocale && SUPPORTED_LANGUAGES.find(l => l.code === savedLocale)) {
      setLocaleState(savedLocale);
    } else {
      // Auto-detect from browser
      const browserLang = navigator.language.split('-')[0];
      const supportedLang = SUPPORTED_LANGUAGES.find(l => l.code === browserLang);
      
      if (supportedLang) {
        setLocaleState(supportedLang.code);
      } else {
        // Detect from location (IP-based, would use API in production)
        detectLanguageFromLocation();
      }
    }
    setIsInitialized(true);
  }, []);

  // Load translations when locale changes
  useEffect(() => {
    if (!isInitialized) return;
    
    loadTranslations(locale);
    
    const lang = SUPPORTED_LANGUAGES.find(l => l.code === locale);
    if (lang && typeof document !== 'undefined') {
      setDir(lang.rtl ? 'rtl' : 'ltr');
      setCurrency(lang.currency);
      document.documentElement.dir = lang.rtl ? 'rtl' : 'ltr';
      document.documentElement.lang = locale;
    }
  }, [locale, isInitialized]);

  const detectLanguageFromLocation = async () => {
    try {
      // In production, use IP geolocation API
      // For now, using browser timezone as hint
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      
      if (timeZone.includes('Asia/Kolkata') || timeZone.includes('Asia/Calcutta')) {
        setLocaleState('hi'); // Hindi for India
      } else if (timeZone.includes('Asia/Dubai') || timeZone.includes('Asia/Riyadh')) {
        setLocaleState('ar'); // Arabic for Middle East
      } else if (timeZone.includes('Europe/Moscow')) {
        setLocaleState('ru'); // Russian
      } else if (timeZone.includes('Europe/Madrid') || timeZone.includes('America/Mexico')) {
        setLocaleState('es'); // Spanish
      } else if (timeZone.includes('Europe/Paris')) {
        setLocaleState('fr'); // French
      }
    } catch (error) {
      console.log('Could not detect location');
    }
  };

  const loadTranslations = async (lang: string) => {
    try {
      const response = await fetch(`/locales/${lang}/common.json`);
      if (!response.ok) {
        throw new Error(`Failed to load translations for ${lang}`);
      }
      const data = await response.json();
      setTranslations(data);
    } catch (error) {
      console.error('Error loading translations:', error);
      // Fallback to English
      if (lang !== 'en') {
        try {
          const fallbackResponse = await fetch(`/locales/en/common.json`);
          if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            setTranslations(fallbackData);
          }
        } catch (fallbackError) {
          console.error('Error loading English fallback:', fallbackError);
        }
      }
    }
  };

  const setLocale = (newLocale: string) => {
    if (!SUPPORTED_LANGUAGES.find(l => l.code === newLocale)) {
      console.warn(`Unsupported language: ${newLocale}`);
      return;
    }
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred-language', newLocale);
    }
  };

  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations;
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  };

  const value = {
    locale,
    setLocale,
    t,
    dir,
    currency,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

