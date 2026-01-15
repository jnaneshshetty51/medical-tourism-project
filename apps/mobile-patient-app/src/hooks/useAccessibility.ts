/**
 * Accessibility Hook
 * Provides accessibility utilities and settings
 */

import { useState, useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCESSIBILITY_STORAGE_KEY = 'accessibility_settings';

export interface AccessibilitySettings {
  reduceMotion: boolean;
  reduceTransparency: boolean;
  screenReaderEnabled: boolean;
  fontSizeScale: number;
  highContrast: boolean;
  boldText: boolean;
}

export function useAccessibility() {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    reduceMotion: false,
    reduceTransparency: false,
    screenReaderEnabled: false,
    fontSizeScale: 1.0,
    highContrast: false,
    boldText: false,
  });

  useEffect(() => {
    checkAccessibilityFeatures();
    loadSettings();
  }, []);

  const checkAccessibilityFeatures = async () => {
    try {
      const [
        reduceMotionEnabled,
        reduceTransparencyEnabled,
        screenReaderEnabled,
        boldTextEnabled,
      ] = await Promise.all([
        AccessibilityInfo.isReduceMotionEnabled(),
        AccessibilityInfo.isReduceTransparencyEnabled(),
        AccessibilityInfo.isScreenReaderEnabled(),
        AccessibilityInfo.isBoldTextEnabled(),
      ]);

      setSettings((prev) => ({
        ...prev,
        reduceMotion: reduceMotionEnabled,
        reduceTransparency: reduceTransparencyEnabled,
        screenReaderEnabled,
        boldText: boldTextEnabled,
      }));
    } catch (error) {
      console.error('Error checking accessibility features:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem(ACCESSIBILITY_STORAGE_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings((prev) => ({ ...prev, ...parsed }));
      }
    } catch (error) {
      console.error('Error loading accessibility settings:', error);
    }
  };

  const saveSettings = async (newSettings: Partial<AccessibilitySettings>) => {
    try {
      const updated = { ...settings, ...newSettings };
      setSettings(updated);
      await AsyncStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving accessibility settings:', error);
    }
  };

  const announceForAccessibility = (message: string) => {
    if (settings.screenReaderEnabled) {
      AccessibilityInfo.announceForAccessibility(message);
    }
  };

  return {
    settings,
    saveSettings,
    announceForAccessibility,
  };
}
