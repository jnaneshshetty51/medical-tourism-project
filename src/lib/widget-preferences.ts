// Widget preferences management using localStorage

export interface WidgetConfig {
    id: string;
    visible: boolean;
    order: number;
    settings?: Record<string, any>;
}

export interface DashboardLayout {
    widgets: WidgetConfig[];
    lastUpdated: string;
}

const STORAGE_KEY = 'admin-dashboard-widgets';

// Default widget configuration
export const DEFAULT_WIDGETS: WidgetConfig[] = [
    // KPI Cards
    { id: 'kpi-new-cases', visible: true, order: 0 },
    { id: 'kpi-active-cases', visible: true, order: 1 },
    { id: 'kpi-total-patients', visible: true, order: 2 },
    { id: 'kpi-revenue', visible: true, order: 3 },
    { id: 'kpi-conversion-rate', visible: true, order: 4 },
    { id: 'kpi-avg-case-value', visible: true, order: 5 },
    { id: 'kpi-pending-payments', visible: true, order: 6 },
    { id: 'kpi-failed-payments', visible: true, order: 7 },
    { id: 'kpi-refunds', visible: true, order: 8 },
    { id: 'kpi-active-appointments', visible: true, order: 9 },
    { id: 'kpi-travel-requests', visible: true, order: 10 },
    { id: 'kpi-document-requests', visible: true, order: 11 },
    { id: 'kpi-hospital-partners', visible: true, order: 12 },
    { id: 'kpi-staff-performance', visible: true, order: 13 },
    { id: 'kpi-response-time', visible: true, order: 14 },
    { id: 'kpi-resolution-time', visible: true, order: 15 },
    { id: 'kpi-cac', visible: true, order: 16 },
    { id: 'kpi-ltv', visible: true, order: 17 },
    { id: 'kpi-quote-conversion', visible: true, order: 18 },
    { id: 'kpi-satisfaction', visible: true, order: 19 },
    { id: 'kpi-nps', visible: true, order: 20 },
    // Charts
    { id: 'chart-revenue-trend', visible: true, order: 21 },
    { id: 'chart-case-status', visible: true, order: 22 },
    { id: 'chart-treatment-distribution', visible: true, order: 23 },
    { id: 'chart-destination-distribution', visible: true, order: 24 },
    { id: 'chart-payment-status', visible: true, order: 25 },
    { id: 'chart-quote-conversion', visible: true, order: 26 },
    { id: 'chart-monthly-comparison', visible: true, order: 27 },
    { id: 'chart-staff-workload', visible: true, order: 28 },
    { id: 'chart-hospital-performance', visible: true, order: 29 },
    { id: 'chart-doctor-performance', visible: true, order: 30 },
    { id: 'chart-patient-acquisition', visible: true, order: 31 },
    // Other widgets
    { id: 'period-comparison', visible: true, order: 31 },
    { id: 'export-menu', visible: true, order: 32 },
    { id: 'scheduled-reports', visible: true, order: 33 },
    { id: 'activity-stream', visible: true, order: 34 },
    { id: 'quick-actions', visible: true, order: 35 },
    { id: 'alerts-center', visible: true, order: 36 },
    { id: 'daily-task-list', visible: true, order: 37 }, // Daily task list widget
];

export function getWidgetPreferences(): DashboardLayout {
    if (typeof window === 'undefined') {
        return { widgets: DEFAULT_WIDGETS, lastUpdated: new Date().toISOString() };
    }

    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            // Merge with defaults to handle new widgets
            const merged = mergeWithDefaults(parsed.widgets || []);
            return { widgets: merged, lastUpdated: parsed.lastUpdated || new Date().toISOString() };
        }
    } catch (error) {
        console.error('Error loading widget preferences:', error);
    }

    return { widgets: DEFAULT_WIDGETS, lastUpdated: new Date().toISOString() };
}

export function saveWidgetPreferences(layout: DashboardLayout): void {
    if (typeof window === 'undefined') return;

    try {
        const toSave = {
            ...layout,
            lastUpdated: new Date().toISOString(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (error) {
        console.error('Error saving widget preferences:', error);
    }
}

export function updateWidgetVisibility(widgetId: string, visible: boolean): void {
    const layout = getWidgetPreferences();
    const widget = layout.widgets.find((w) => w.id === widgetId);
    if (widget) {
        widget.visible = visible;
        saveWidgetPreferences(layout);
    }
}

export function updateWidgetOrder(widgetIds: string[]): void {
    const layout = getWidgetPreferences();
    const widgetMap = new Map(layout.widgets.map((w) => [w.id, w]));

    layout.widgets = widgetIds.map((id, index) => {
        const widget = widgetMap.get(id) || { id, visible: true, order: index };
        widget.order = index;
        return widget;
    });

    // Add any missing widgets
    DEFAULT_WIDGETS.forEach((defaultWidget) => {
        if (!widgetMap.has(defaultWidget.id)) {
            layout.widgets.push({ ...defaultWidget, order: layout.widgets.length });
        }
    });

    saveWidgetPreferences(layout);
}

export function updateWidgetSettings(widgetId: string, settings: Record<string, any>): void {
    const layout = getWidgetPreferences();
    const widget = layout.widgets.find((w) => w.id === widgetId);
    if (widget) {
        widget.settings = { ...widget.settings, ...settings };
        saveWidgetPreferences(layout);
    }
}

export function resetWidgetPreferences(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
}

function mergeWithDefaults(stored: WidgetConfig[]): WidgetConfig[] {
    const storedMap = new Map(stored.map((w) => [w.id, w]));
    const merged: WidgetConfig[] = [];

    // Add all default widgets, using stored config if available
    DEFAULT_WIDGETS.forEach((defaultWidget) => {
        const storedWidget = storedMap.get(defaultWidget.id);
        if (storedWidget) {
            merged.push({ ...defaultWidget, ...storedWidget });
        } else {
            merged.push({ ...defaultWidget });
        }
    });

    // Sort by order
    merged.sort((a, b) => a.order - b.order);

    return merged;
}

export function getVisibleWidgets(): WidgetConfig[] {
    const layout = getWidgetPreferences();
    return layout.widgets.filter((w) => w.visible).sort((a, b) => a.order - b.order);
}

