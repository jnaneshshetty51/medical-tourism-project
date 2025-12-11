'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { useLanguage, SUPPORTED_LANGUAGES } from '@/contexts/LanguageContext';
import styles from './LanguageSelector.module.css';

export default function LanguageSelector() {
  const { locale, setLocale, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.code === locale);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLanguageChange = (langCode: string) => {
    if (langCode === locale) {
      setIsOpen(false);
      return;
    }
    
    setLocale(langCode);
    setIsOpen(false);
    
    // Show notification (optional - can be replaced with toast)
    const langName = SUPPORTED_LANGUAGES.find(l => l.code === langCode)?.name;
    console.log(`Language changed to: ${langName}`);
    
    // Force a small delay to ensure translations are loaded
    setTimeout(() => {
      window.dispatchEvent(new Event('languagechange'));
    }, 100);
  };

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={styles.button}
        aria-label="Select language"
      >
        <Globe size={18} />
        <span className={styles.currentLang}>
          {currentLanguage?.flag} {currentLanguage?.code.toUpperCase()}
        </span>
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <Globe size={16} />
            <span>Select Language</span>
          </div>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`${styles.langOption} ${locale === lang.code ? styles.active : ''}`}
            >
              <span className={styles.flag}>{lang.flag}</span>
              <span className={styles.langName}>{lang.name}</span>
              {locale === lang.code && (
                <Check size={16} className={styles.checkIcon} />
              )}
              {lang.rtl && (
                <span className={styles.rtlBadge}>RTL</span>
              )}
            </button>
          ))}
          <div className={styles.dropdownFooter}>
            <span>More languages coming soon</span>
          </div>
        </div>
      )}
    </div>
  );
}

