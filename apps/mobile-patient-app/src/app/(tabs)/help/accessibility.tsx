/**
 * Patient App - Accessibility Settings Screen
 */

import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAccessibility } from '@hooks/useAccessibility';
import { useTranslation } from 'react-i18next';

export default function AccessibilityScreen() {
  const { t } = useTranslation();
  const { settings, saveSettings } = useAccessibility();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Accessibility</Text>
        <Text style={styles.subtitle}>Customize the app for your needs</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Display</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="text" size={24} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Font Size</Text>
              <Text style={styles.settingDescription}>
                Current: {Math.round(settings.fontSizeScale * 100)}%
              </Text>
            </View>
          </View>
          <View style={styles.fontSizeControls}>
            <Text
              style={styles.fontSizeButton}
              onPress={() => saveSettings({ fontSizeScale: Math.max(0.8, settings.fontSizeScale - 0.1) })}
            >
              A-
            </Text>
            <Text style={styles.fontSizeValue}>
              {Math.round(settings.fontSizeScale * 100)}%
            </Text>
            <Text
              style={styles.fontSizeButton}
              onPress={() => saveSettings({ fontSizeScale: Math.min(1.5, settings.fontSizeScale + 0.1) })}
            >
              A+
            </Text>
          </View>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="contrast" size={24} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>High Contrast</Text>
              <Text style={styles.settingDescription}>
                Increase contrast for better visibility
              </Text>
            </View>
          </View>
          <Switch
            value={settings.highContrast}
            onValueChange={(value) => saveSettings({ highContrast: value })}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="eye" size={24} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Bold Text</Text>
              <Text style={styles.settingDescription}>
                {settings.boldText ? 'Enabled' : 'Disabled'} (System Setting)
              </Text>
            </View>
          </View>
          <Ionicons name="checkmark-circle" size={24} color={settings.boldText ? '#34C759' : '#ccc'} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Motion</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="move" size={24} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Reduce Motion</Text>
              <Text style={styles.settingDescription}>
                {settings.reduceMotion ? 'Enabled' : 'Disabled'} (System Setting)
              </Text>
            </View>
          </View>
          <Ionicons name="checkmark-circle" size={24} color={settings.reduceMotion ? '#34C759' : '#ccc'} />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="layers" size={24} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Reduce Transparency</Text>
              <Text style={styles.settingDescription}>
                {settings.reduceTransparency ? 'Enabled' : 'Disabled'} (System Setting)
              </Text>
            </View>
          </View>
          <Ionicons name="checkmark-circle" size={24} color={settings.reduceTransparency ? '#34C759' : '#ccc'} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Screen Reader</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="volume-high" size={24} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Screen Reader</Text>
              <Text style={styles.settingDescription}>
                {settings.screenReaderEnabled ? 'Enabled' : 'Disabled'} (System Setting)
              </Text>
            </View>
          </View>
          <Ionicons name="checkmark-circle" size={24} color={settings.screenReaderEnabled ? '#34C759' : '#ccc'} />
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color="#007AFF" />
          <Text style={styles.infoText}>
            Screen reader settings are managed by your device. Enable VoiceOver (iOS) or TalkBack (Android) in your device settings.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tips</Text>
        <View style={styles.tipItem}>
          <Ionicons name="bulb" size={20} color="#FF9500" />
          <Text style={styles.tipText}>
            All interactive elements have accessibility labels for screen readers
          </Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="bulb" size={20} color="#FF9500" />
          <Text style={styles.tipText}>
            Font size scales automatically with your device settings
          </Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="bulb" size={20} color="#FF9500" />
          <Text style={styles.tipText}>
            High contrast mode adds borders to improve visibility
          </Text>
        </View>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  fontSizeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fontSizeButton: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
    paddingHorizontal: 8,
  },
  fontSizeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    minWidth: 50,
    textAlign: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#f0f9ff',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
