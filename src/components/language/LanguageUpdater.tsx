'use client';

import { useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

/**
 * Component to update HTML lang and dir attributes based on current language
 * This ensures proper SEO and accessibility
 */
export default function LanguageUpdater() {
  const { locale, dir } = useLanguage();

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = dir;
    }
  }, [locale, dir]);

  return null;
}

