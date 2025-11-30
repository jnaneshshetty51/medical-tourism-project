'use client';

import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { getWidgetPreferences, updateWidgetSettings, WidgetConfig } from '@/lib/widget-preferences';
import styles from './WidgetSettings.module.css';

interface WidgetSettingsProps {
    widgetId: string;
    isOpen: boolean;
    onClose: () => void;
    onSave?: () => void;
}

export default function WidgetSettings({ widgetId, isOpen, onClose, onSave }: WidgetSettingsProps) {
    const [settings, setSettings] = useState<Record<string, any>>({});
    const [widget, setWidget] = useState<WidgetConfig | null>(null);

    useEffect(() => {
        if (isOpen && widgetId) {
            const prefs = getWidgetPreferences();
            const found = prefs.widgets.find((w) => w.id === widgetId);
            if (found) {
                setWidget(found);
                setSettings(found.settings || {});
            }
        }
    }, [isOpen, widgetId]);

    const handleSave = () => {
        if (widgetId) {
            updateWidgetSettings(widgetId, settings);
            onSave?.();
            onClose();
        }
    };

    const updateSetting = (key: string, value: any) => {
        setSettings((prev) => ({ ...prev, [key]: value }));
    };

    if (!isOpen || !widget) return null;

    // Widget-specific settings based on widget type
    const renderSettings = () => {
        if (widgetId.startsWith('chart-')) {
            return (
                <div className={styles.settingsGroup}>
                    <h3>Chart Settings</h3>
                    <div className={styles.settingItem}>
                        <label>Show Legend</label>
                        <input
                            type="checkbox"
                            checked={settings.showLegend !== false}
                            onChange={(e) => updateSetting('showLegend', e.target.checked)}
                        />
                    </div>
                    <div className={styles.settingItem}>
                        <label>Show Grid Lines</label>
                        <input
                            type="checkbox"
                            checked={settings.showGridLines !== false}
                            onChange={(e) => updateSetting('showGridLines', e.target.checked)}
                        />
                    </div>
                    <div className={styles.settingItem}>
                        <label>Chart Height (px)</label>
                        <input
                            type="number"
                            value={settings.height || 300}
                            onChange={(e) => updateSetting('height', parseInt(e.target.value))}
                            min={200}
                            max={800}
                        />
                    </div>
                </div>
            );
        }

        if (widgetId.startsWith('kpi-')) {
            return (
                <div className={styles.settingsGroup}>
                    <h3>KPI Settings</h3>
                    <div className={styles.settingItem}>
                        <label>Show Trend Indicator</label>
                        <input
                            type="checkbox"
                            checked={settings.showTrend !== false}
                            onChange={(e) => updateSetting('showTrend', e.target.checked)}
                        />
                    </div>
                    <div className={styles.settingItem}>
                        <label>Show Footer</label>
                        <input
                            type="checkbox"
                            checked={settings.showFooter !== false}
                            onChange={(e) => updateSetting('showFooter', e.target.checked)}
                        />
                    </div>
                </div>
            );
        }

        if (widgetId === 'activity-stream') {
            return (
                <div className={styles.settingsGroup}>
                    <h3>Activity Stream Settings</h3>
                    <div className={styles.settingItem}>
                        <label>Items to Display</label>
                        <input
                            type="number"
                            value={settings.limit || 50}
                            onChange={(e) => updateSetting('limit', parseInt(e.target.value))}
                            min={10}
                            max={100}
                        />
                    </div>
                    <div className={styles.settingItem}>
                        <label>Auto Refresh</label>
                        <input
                            type="checkbox"
                            checked={settings.autoRefresh !== false}
                            onChange={(e) => updateSetting('autoRefresh', e.target.checked)}
                        />
                    </div>
                    <div className={styles.settingItem}>
                        <label>Refresh Interval (seconds)</label>
                        <input
                            type="number"
                            value={settings.refreshInterval || 30}
                            onChange={(e) => updateSetting('refreshInterval', parseInt(e.target.value))}
                            min={5}
                            max={300}
                        />
                    </div>
                </div>
            );
        }

        return (
            <div className={styles.settingsGroup}>
                <p className={styles.noSettings}>No specific settings available for this widget.</p>
            </div>
        );
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2>Widget Settings</h2>
                    <button onClick={onClose} className={styles.closeButton}>
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className={styles.content}>
                    <div className={styles.widgetInfo}>
                        <span className={styles.widgetId}>Widget: {widgetId}</span>
                    </div>
                    {renderSettings()}
                </div>

                <div className={styles.footer}>
                    <button onClick={onClose} className={styles.cancelButton}>
                        Cancel
                    </button>
                    <button onClick={handleSave} className={styles.saveButton}>
                        <Save className="w-4 h-4" />
                        Save Settings
                    </button>
                </div>
            </div>
        </div>
    );
}

