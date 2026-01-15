/**
 * Widget Settings Modal
 * Allows users to reorder, customize size, and configure widget settings
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { widgetManager, WidgetConfig, WidgetSize, WIDGET_PRESETS } from '../../services/widgetManager';
import { theme } from '../../theme';

interface WidgetSettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function WidgetSettingsModal({
  visible,
  onClose,
  onSave,
}: WidgetSettingsModalProps) {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedWidget, setExpandedWidget] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);

  useEffect(() => {
    if (visible) {
      loadWidgets();
    }
  }, [visible]);

  const loadWidgets = async () => {
    try {
      const preferences = await widgetManager.getPreferences();
      setWidgets(preferences.widgets);
    } catch (error) {
      console.error('Error loading widgets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVisibility = async (widgetId: string) => {
    try {
      await widgetManager.toggleWidgetVisibility(widgetId);
      await loadWidgets();
    } catch (error) {
      console.error('Error toggling widget visibility:', error);
      Alert.alert('Error', 'Failed to update widget visibility');
    }
  };

  const handleDragEnd = async ({ data }: { data: WidgetConfig[] }) => {
    const widgetIds = data.map((w) => w.id);
    try {
      await widgetManager.updateWidgetOrder(widgetIds);
      setWidgets(data);
    } catch (error) {
      console.error('Error updating widget order:', error);
      Alert.alert('Error', 'Failed to update widget order');
      await loadWidgets();
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Widgets',
      'Are you sure you want to reset all widgets to default settings?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await widgetManager.resetToDefaults();
              await loadWidgets();
            } catch (error) {
              Alert.alert('Error', 'Failed to reset widgets');
            }
          },
        },
      ]
    );
  };

  const handleSave = async () => {
    onSave();
    onClose();
  };

  const handleSizeChange = async (widgetId: string, size: WidgetSize) => {
    try {
      await widgetManager.updateWidgetSize(widgetId, size);
      await loadWidgets();
    } catch (error) {
      Alert.alert('Error', 'Failed to update widget size');
    }
  };

  const handleApplyPreset = async (presetId: string) => {
    try {
      await widgetManager.applyPreset(presetId);
      await loadWidgets();
      setShowPresets(false);
      Alert.alert('Success', 'Preset applied successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to apply preset');
    }
  };

  const handleExport = async () => {
    try {
      const config = await widgetManager.exportConfiguration();
      const fileName = `dashboard-config-${Date.now()}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, config);
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Export', 'Configuration exported. File saved to: ' + fileUri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export configuration');
    }
  };

  const handleImport = () => {
    Alert.prompt(
      'Import Configuration',
      'Paste your dashboard configuration JSON:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          onPress: async (configJson) => {
            if (!configJson) {
              Alert.alert('Error', 'No configuration provided');
              return;
            }
            try {
              await widgetManager.importConfiguration(configJson);
              await loadWidgets();
              Alert.alert('Success', 'Configuration imported successfully');
            } catch (error) {
              Alert.alert('Error', (error as Error).message);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const handleNotificationCountChange = async (widgetId: string, count: string) => {
    const numCount = parseInt(count, 10);
    if (isNaN(numCount) || numCount < 1 || numCount > 20) {
      Alert.alert('Error', 'Please enter a number between 1 and 20');
      return;
    }
    try {
      await widgetManager.updateWidgetSettings(widgetId, { maxItems: numCount });
      await loadWidgets();
    } catch (error) {
      Alert.alert('Error', 'Failed to update notification count');
    }
  };

  const getWidgetLabel = (widgetId: string): string => {
    const labels: Record<string, string> = {
      stats: 'Statistics Cards',
      quickActions: 'Quick Actions',
      caseTimeline: 'Case Timeline',
      nextAction: 'Next Action',
      caseManager: 'Case Manager',
      hospital: 'Hospital Info',
      notifications: 'Notifications',
    };
    return labels[widgetId] || widgetId;
  };

  const renderItem = ({ item, drag, isActive }: RenderItemParams<WidgetConfig>) => {
    const isExpanded = expandedWidget === item.id;
    const size = item.size || 'medium';
    
    return (
      <ScaleDecorator>
        <View style={styles.widgetItemContainer}>
          <TouchableOpacity
            onLongPress={drag}
            disabled={isActive}
            style={[
              styles.widgetItem,
              isActive && styles.widgetItemActive,
            ]}
            onPress={() => setExpandedWidget(isExpanded ? null : item.id)}
          >
            <View style={styles.widgetItemContent}>
              <View style={styles.dragHandle}>
                <Ionicons name="reorder-three" size={24} color="#9ca3af" />
              </View>
              <View style={styles.widgetInfo}>
                <Text style={styles.widgetLabel}>{getWidgetLabel(item.id)}</Text>
                {item.size && (
                  <Text style={styles.widgetSize}>Size: {size}</Text>
                )}
              </View>
              <View style={styles.widgetActions}>
                <Switch
                  value={item.visible}
                  onValueChange={() => handleToggleVisibility(item.id)}
                  trackColor={{ false: '#d1d5db', true: theme.colors.primary }}
                  thumbColor={item.visible ? '#fff' : '#f3f4f6'}
                />
                <Ionicons
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color="#9ca3af"
                  style={styles.expandIcon}
                />
              </View>
            </View>
          </TouchableOpacity>
          
          {isExpanded && (
            <View style={styles.expandedContent}>
              {/* Size Selection */}
              <View style={styles.settingSection}>
                <Text style={styles.settingLabel}>Widget Size</Text>
                <View style={styles.sizeButtons}>
                  {(['small', 'medium', 'large'] as WidgetSize[]).map((sizeOption) => (
                    <TouchableOpacity
                      key={sizeOption}
                      style={[
                        styles.sizeButton,
                        size === sizeOption && styles.sizeButtonActive,
                      ]}
                      onPress={() => handleSizeChange(item.id, sizeOption)}
                    >
                      <Text
                        style={[
                          styles.sizeButtonText,
                          size === sizeOption && styles.sizeButtonTextActive,
                        ]}
                      >
                        {sizeOption.charAt(0).toUpperCase() + sizeOption.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Widget-specific settings */}
              {item.id === 'notifications' && (
                <View style={styles.settingSection}>
                  <Text style={styles.settingLabel}>Max Notifications</Text>
                  <TextInput
                    style={styles.numberInput}
                    keyboardType="numeric"
                    value={String(item.settings?.maxItems || 5)}
                    onChangeText={(text) => {
                      const updatedWidgets = widgets.map((w) =>
                        w.id === item.id
                          ? { ...w, settings: { ...w.settings, maxItems: parseInt(text, 10) || 5 } }
                          : w
                      );
                      setWidgets(updatedWidgets);
                    }}
                    onBlur={(e) => handleNotificationCountChange(item.id, e.nativeEvent.text)}
                    placeholder="5"
                  />
                </View>
              )}
            </View>
          )}
        </View>
      </ScaleDecorator>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Customize Dashboard</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        {/* Presets Section */}
        {showPresets ? (
          <ScrollView style={styles.presetsContainer}>
            <View style={styles.presetsHeader}>
              <TouchableOpacity onPress={() => setShowPresets(false)}>
                <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.presetsTitle}>Choose a Preset</Text>
            </View>
            {WIDGET_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.id}
                style={styles.presetCard}
                onPress={() => handleApplyPreset(preset.id)}
              >
                <Text style={styles.presetName}>{preset.name}</Text>
                <Text style={styles.presetDescription}>{preset.description}</Text>
                <Text style={styles.presetWidgets}>
                  {preset.widgets.filter((w) => w.visible).length} widgets visible
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <>
            <View style={styles.instructions}>
              <Ionicons name="information-circle" size={20} color={theme.colors.primary} />
              <Text style={styles.instructionsText}>
                Long press and drag to reorder. Tap widgets to customize size and settings.
              </Text>
            </View>

            {/* Quick Actions */}
            <View style={styles.quickActionsBar}>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={() => setShowPresets(true)}
              >
                <Ionicons name="grid" size={18} color={theme.colors.primary} />
                <Text style={styles.quickActionText}>Presets</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={handleExport}
              >
                <Ionicons name="download-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.quickActionText}>Export</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={handleImport}
              >
                <Ionicons name="cloud-upload-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.quickActionText}>Import</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <Text>Loading widgets...</Text>
              </View>
            ) : (
              <DraggableFlatList
                data={widgets}
                onDragEnd={handleDragEnd}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
              />
            )}
          </>
        )}

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.footerButton, styles.resetButton]}
            onPress={handleReset}
          >
            <Text style={styles.resetButtonText}>Reset to Defaults</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.footerButton, styles.saveButton]}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.elevation.level2,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  closeButton: {
    padding: 4,
  },
  instructions: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: theme.colors.primary + '10',
    margin: 16,
    borderRadius: 8,
    gap: 8,
  },
  instructionsText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  quickActionsBar: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.elevation.level2,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.primary + '10',
    borderRadius: 8,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  widgetItemContainer: {
    marginBottom: 8,
  },
  widgetItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.elevation.level2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  widgetItemActive: {
    opacity: 0.8,
    transform: [{ scale: 1.02 }],
  },
  widgetItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  dragHandle: {
    padding: 4,
  },
  widgetInfo: {
    flex: 1,
  },
  widgetLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  widgetSize: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  widgetActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expandIcon: {
    marginLeft: 8,
  },
  expandedContent: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.elevation.level2,
  },
  settingSection: {
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  sizeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sizeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.colors.elevation.level2,
    alignItems: 'center',
  },
  sizeButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  sizeButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  sizeButtonTextActive: {
    color: '#fff',
  },
  numberInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.colors.elevation.level2,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  presetsContainer: {
    flex: 1,
    padding: 16,
  },
  presetsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  presetsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  presetCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.elevation.level2,
  },
  presetName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  presetDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  presetWidgets: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.elevation.level2,
    backgroundColor: '#fff',
  },
  footerButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: '#f3f4f6',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
