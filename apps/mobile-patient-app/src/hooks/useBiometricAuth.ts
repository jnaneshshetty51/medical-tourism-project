/**
 * Biometric Authentication Hook
 * Handles biometric authentication using expo-local-authentication
 */

import { useState, useEffect } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BIOMETRIC_ENABLED_KEY = 'biometric_auth_enabled';
const BIOMETRIC_CREDENTIALS_KEY = 'biometric_credentials';

export interface BiometricAuthState {
  isAvailable: boolean;
  isEnabled: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
  canAuthenticate: boolean;
}

export function useBiometricAuth() {
  const [authState, setAuthState] = useState<BiometricAuthState>({
    isAvailable: false,
    isEnabled: false,
    supportedTypes: [],
    canAuthenticate: false,
  });

  useEffect(() => {
    checkBiometricAvailability();
    loadBiometricSettings();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

      setAuthState((prev) => ({
        ...prev,
        isAvailable: compatible && isEnrolled,
        supportedTypes,
        canAuthenticate: compatible && isEnrolled,
      }));
    } catch (error) {
      console.error('Error checking biometric availability:', error);
    }
  };

  const loadBiometricSettings = async () => {
    try {
      const enabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
      setAuthState((prev) => ({
        ...prev,
        isEnabled: enabled === 'true',
      }));
    } catch (error) {
      console.error('Error loading biometric settings:', error);
    }
  };

  const authenticate = async (): Promise<boolean> => {
    try {
      if (!authState.canAuthenticate) {
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to continue',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      return result.success;
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return false;
    }
  };

  const enableBiometric = async (credentials: { email: string; password: string }) => {
    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true');
      await AsyncStorage.setItem(BIOMETRIC_CREDENTIALS_KEY, JSON.stringify(credentials));
      setAuthState((prev) => ({ ...prev, isEnabled: true }));
      return true;
    } catch (error) {
      console.error('Error enabling biometric:', error);
      return false;
    }
  };

  const disableBiometric = async () => {
    try {
      await AsyncStorage.removeItem(BIOMETRIC_ENABLED_KEY);
      await AsyncStorage.removeItem(BIOMETRIC_CREDENTIALS_KEY);
      setAuthState((prev) => ({ ...prev, isEnabled: false }));
      return true;
    } catch (error) {
      console.error('Error disabling biometric:', error);
      return false;
    }
  };

  const getStoredCredentials = async (): Promise<{ email: string; password: string } | null> => {
    try {
      const credentials = await AsyncStorage.getItem(BIOMETRIC_CREDENTIALS_KEY);
      if (credentials) {
        return JSON.parse(credentials);
      }
      return null;
    } catch (error) {
      console.error('Error getting stored credentials:', error);
      return null;
    }
  };

  return {
    ...authState,
    authenticate,
    enableBiometric,
    disableBiometric,
    getStoredCredentials,
  };
}
