/**
 * Widget Manager Service
 * Manages dashboard widget preferences (order, visibility) using AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const WIDGET_PREFERENCES_KEY = '@patient_dashboard_widgets';

export type WidgetSize = 'small' | 'medium' | 'large';

export interface WidgetConfig {
  id: string;
  visible: boolean;
  order: number;
  size?: WidgetSize;
  settings?: Record<string, any>; // Widget-specific settings
}

export interface WidgetPreset {
  id: string;
  name: string;
  description: string;
  widgets: WidgetConfig[];
}

export interface WidgetPreferences {
  widgets: WidgetConfig[];
  lastUpdated: string;
}

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'stats', visible: true, order: 0, size: 'medium' },
  { id: 'quickActions', visible: true, order: 1, size: 'medium' },
  { id: 'caseTimeline', visible: true, order: 2, size: 'medium' },
  { id: 'nextAction', visible: true, order: 3, size: 'medium' },
  { id: 'caseManager', visible: true, order: 4, size: 'medium' },
  { id: 'hospital', visible: true, order: 5, size: 'medium' },
  { id: 'notifications', visible: true, order: 6, size: 'medium', settings: { maxItems: 5 } },
];

// Widget Presets
export const WIDGET_PRESETS: WidgetPreset[] = [
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Essential widgets only',
    widgets: [
      { id: 'stats', visible: true, order: 0, size: 'medium' },
      { id: 'quickActions', visible: true, order: 1, size: 'medium' },
      { id: 'nextAction', visible: true, order: 2, size: 'medium' },
      { id: 'caseTimeline', visible: false, order: 3, size: 'medium' },
      { id: 'caseManager', visible: false, order: 4, size: 'medium' },
      { id: 'hospital', visible: false, order: 5, size: 'medium' },
      { id: 'notifications', visible: false, order: 6, size: 'medium', settings: { maxItems: 5 } },
    ],
  },
  {
    id: 'full',
    name: 'Full Dashboard',
    description: 'All widgets visible',
    widgets: [
      { id: 'stats', visible: true, order: 0, size: 'medium' },
      { id: 'quickActions', visible: true, order: 1, size: 'medium' },
      { id: 'caseTimeline', visible: true, order: 2, size: 'medium' },
      { id: 'nextAction', visible: true, order: 3, size: 'medium' },
      { id: 'caseManager', visible: true, order: 4, size: 'medium' },
      { id: 'hospital', visible: true, order: 5, size: 'medium' },
      { id: 'notifications', visible: true, order: 6, size: 'medium', settings: { maxItems: 5 } },
    ],
  },
  {
    id: 'focus',
    name: 'Focus Mode',
    description: 'Case-focused widgets',
    widgets: [
      { id: 'stats', visible: true, order: 0, size: 'large' },
      { id: 'caseTimeline', visible: true, order: 1, size: 'large' },
      { id: 'nextAction', visible: true, order: 2, size: 'large' },
      { id: 'caseManager', visible: true, order: 3, size: 'medium' },
      { id: 'hospital', visible: true, order: 4, size: 'medium' },
      { id: 'quickActions', visible: false, order: 5, size: 'medium' },
      { id: 'notifications', visible: false, order: 6, size: 'medium', settings: { maxItems: 5 } },
    ],
  },
];

export const widgetManager = {
  /**
   * Get widget preferences from storage
   */
  async getPreferences(): Promise<WidgetPreferences> {
    try {
      const stored = await AsyncStorage.getItem(WIDGET_PREFERENCES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as WidgetPreferences;
        // Merge with defaults to handle new widgets
        const defaultIds = new Set(DEFAULT_WIDGETS.map((w) => w.id));
        const storedIds = new Set(parsed.widgets.map((w) => w.id));
        
        // Add any new widgets from defaults
        const mergedWidgets = [...parsed.widgets];
        DEFAULT_WIDGETS.forEach((defaultWidget) => {
          if (!storedIds.has(defaultWidget.id)) {
            mergedWidgets.push({
              ...defaultWidget,
              order: Math.max(...mergedWidgets.map((w) => w.order), -1) + 1,
            });
          }
        });
        
        return {
          widgets: mergedWidgets.sort((a, b) => a.order - b.order),
          lastUpdated: parsed.lastUpdated,
        };
      }
      
      // Return defaults if nothing stored
      return {
        widgets: DEFAULT_WIDGETS,
        lastUpdated: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error loading widget preferences:', error);
      return {
        widgets: DEFAULT_WIDGETS,
        lastUpdated: new Date().toISOString(),
      };
    }
  },

  /**
   * Save widget preferences to storage
   */
  async savePreferences(preferences: WidgetPreferences): Promise<void> {
    try {
      await AsyncStorage.setItem(
        WIDGET_PREFERENCES_KEY,
        JSON.stringify({
          ...preferences,
          lastUpdated: new Date().toISOString(),
        })
      );
    } catch (error) {
      console.error('Error saving widget preferences:', error);
      throw error;
    }
  },

  /**
   * Update widget order
   */
  async updateWidgetOrder(widgetIds: string[]): Promise<void> {
    const preferences = await this.getPreferences();
    const widgetMap = new Map(preferences.widgets.map((w) => [w.id, w]));
    
    const updatedWidgets = widgetIds.map((id, index) => {
      const widget = widgetMap.get(id);
      if (widget) {
        return { ...widget, order: index };
      }
      // If widget not found, create default
      return { id, visible: true, order: index };
    });
    
    // Add any widgets not in the new order (shouldn't happen, but safety check)
    preferences.widgets.forEach((widget) => {
      if (!widgetIds.includes(widget.id)) {
        updatedWidgets.push({ ...widget, order: updatedWidgets.length });
      }
    });
    
    await this.savePreferences({
      widgets: updatedWidgets.sort((a, b) => a.order - b.order),
      lastUpdated: new Date().toISOString(),
    });
  },

  /**
   * Toggle widget visibility
   */
  async toggleWidgetVisibility(widgetId: string): Promise<void> {
    const preferences = await this.getPreferences();
    const updatedWidgets = preferences.widgets.map((widget) =>
      widget.id === widgetId ? { ...widget, visible: !widget.visible } : widget
    );
    
    await this.savePreferences({
      widgets: updatedWidgets,
      lastUpdated: new Date().toISOString(),
    });
  },

  /**
   * Reset to default preferences
   */
  async resetToDefaults(): Promise<void> {
    await this.savePreferences({
      widgets: DEFAULT_WIDGETS,
      lastUpdated: new Date().toISOString(),
    });
  },

  /**
   * Apply a preset configuration
   */
  async applyPreset(presetId: string): Promise<void> {
    const preset = WIDGET_PRESETS.find((p) => p.id === presetId);
    if (!preset) {
      throw new Error(`Preset ${presetId} not found`);
    }
    
    await this.savePreferences({
      widgets: preset.widgets,
      lastUpdated: new Date().toISOString(),
    });
  },

  /**
   * Get available presets
   */
  getPresets(): WidgetPreset[] {
    return WIDGET_PRESETS;
  },

  /**
   * Update widget size
   */
  async updateWidgetSize(widgetId: string, size: WidgetSize): Promise<void> {
    const preferences = await this.getPreferences();
    const updatedWidgets = preferences.widgets.map((widget) =>
      widget.id === widgetId ? { ...widget, size } : widget
    );
    
    await this.savePreferences({
      widgets: updatedWidgets,
      lastUpdated: new Date().toISOString(),
    });
  },

  /**
   * Update widget-specific settings
   */
  async updateWidgetSettings(widgetId: string, settings: Record<string, any>): Promise<void> {
    const preferences = await this.getPreferences();
    const updatedWidgets = preferences.widgets.map((widget) =>
      widget.id === widgetId
        ? { ...widget, settings: { ...widget.settings, ...settings } }
        : widget
    );
    
    await this.savePreferences({
      widgets: updatedWidgets,
      lastUpdated: new Date().toISOString(),
    });
  },

  /**
   * Export dashboard configuration
   */
  async exportConfiguration(): Promise<string> {
    const preferences = await this.getPreferences();
    return JSON.stringify(preferences, null, 2);
  },

  /**
   * Import dashboard configuration
   */
  async importConfiguration(configJson: string): Promise<void> {
    try {
      const config = JSON.parse(configJson) as WidgetPreferences;
      // Validate structure
      if (!config.widgets || !Array.isArray(config.widgets)) {
        throw new Error('Invalid configuration format');
      }
      await this.savePreferences(config);
    } catch (error) {
      throw new Error('Failed to import configuration: ' + (error as Error).message);
    }
  },

  /**
   * Get visible widgets in order
   */
  async getVisibleWidgets(): Promise<string[]> {
    const preferences = await this.getPreferences();
    return preferences.widgets
      .filter((w) => w.visible)
      .sort((a, b) => a.order - b.order)
      .map((w) => w.id);
  },
};
