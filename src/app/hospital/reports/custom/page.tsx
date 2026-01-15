'use client';

import { useState, useEffect } from 'react';
import { GripVertical, X, Save, Download, Plus, Trash2, Eye } from 'lucide-react';
import { buildApiUrl, getAuthToken } from '@/lib/api-client';
import styles from './custom.module.css';

interface Metric {
    id: string;
    name: string;
    category: string;
    type: 'number' | 'text' | 'date' | 'currency' | 'percentage';
    aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
}

interface SelectedMetric extends Metric {
    groupBy?: string;
    order?: 'asc' | 'desc';
    position: number;
}

interface ReportSection {
    id: string;
    type: 'table' | 'chart' | 'summary';
    title: string;
    metrics: SelectedMetric[];
    chartType?: 'bar' | 'line' | 'pie' | 'area';
    position: number;
}

interface ReportTemplate {
    id?: string;
    name: string;
    sections: ReportSection[];
    filters: {
        startDate: string;
        endDate: string;
        status?: string[];
        treatmentType?: string[];
    };
}

const availableMetrics: Metric[] = [
    // Cases Metrics
    { id: 'cases.total', name: 'Total Cases', category: 'Cases', type: 'number', aggregation: 'count' },
    { id: 'cases.active', name: 'Active Cases', category: 'Cases', type: 'number', aggregation: 'count' },
    { id: 'cases.completed', name: 'Completed Cases', category: 'Cases', type: 'number', aggregation: 'count' },
    { id: 'cases.status', name: 'Case Status', category: 'Cases', type: 'text' },
    { id: 'cases.createdAt', name: 'Case Created Date', category: 'Cases', type: 'date' },
    
    // Quotes Metrics
    { id: 'quotes.total', name: 'Total Quotes', category: 'Quotes', type: 'number', aggregation: 'count' },
    { id: 'quotes.accepted', name: 'Accepted Quotes', category: 'Quotes', type: 'number', aggregation: 'count' },
    { id: 'quotes.pending', name: 'Pending Quotes', category: 'Quotes', type: 'number', aggregation: 'count' },
    { id: 'quotes.rejected', name: 'Rejected Quotes', category: 'Quotes', type: 'number', aggregation: 'count' },
    { id: 'quotes.conversionRate', name: 'Conversion Rate', category: 'Quotes', type: 'percentage' },
    { id: 'quotes.avgValue', name: 'Average Quote Value', category: 'Quotes', type: 'currency', aggregation: 'avg' },
    { id: 'quotes.totalValue', name: 'Total Quote Value', category: 'Quotes', type: 'currency', aggregation: 'sum' },
    { id: 'quotes.status', name: 'Quote Status', category: 'Quotes', type: 'text' },
    
    // Revenue Metrics
    { id: 'revenue.total', name: 'Total Revenue', category: 'Revenue', type: 'currency', aggregation: 'sum' },
    { id: 'revenue.monthly', name: 'Monthly Revenue', category: 'Revenue', type: 'currency', aggregation: 'sum' },
    { id: 'revenue.avgPayment', name: 'Average Payment', category: 'Revenue', type: 'currency', aggregation: 'avg' },
    { id: 'revenue.paymentCount', name: 'Payment Count', category: 'Revenue', type: 'number', aggregation: 'count' },
    
    // Patient Metrics
    { id: 'patients.count', name: 'Patient Count', category: 'Patients', type: 'number', aggregation: 'count' },
    { id: 'patients.country', name: 'Patient Country', category: 'Patients', type: 'text' },
    { id: 'patients.treatmentType', name: 'Treatment Type', category: 'Patients', type: 'text' },
    
    // Time Metrics
    { id: 'time.avgResponseTime', name: 'Avg Response Time', category: 'Performance', type: 'number', aggregation: 'avg' },
    { id: 'time.avgTimeToQuote', name: 'Avg Time to Quote', category: 'Performance', type: 'number', aggregation: 'avg' },
];

const groupByOptions = [
    { value: 'none', label: 'No Grouping' },
    { value: 'month', label: 'By Month' },
    { value: 'week', label: 'By Week' },
    { value: 'status', label: 'By Status' },
    { value: 'treatmentType', label: 'By Treatment Type' },
    { value: 'country', label: 'By Country' },
];

export default function CustomReportBuilderPage() {
    const [reportName, setReportName] = useState('');
    const [sections, setSections] = useState<ReportSection[]>([]);
    const [selectedSection, setSelectedSection] = useState<string | null>(null);
    const [availableMetricsList, setAvailableMetricsList] = useState<Metric[]>(availableMetrics);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        status: [] as string[],
        treatmentType: [] as string[],
    });
    const [savedTemplates, setSavedTemplates] = useState<ReportTemplate[]>([]);
    const [previewData, setPreviewData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Set default date range
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 30);
        setFilters({
            ...filters,
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0],
        });

        // Load saved templates
        loadSavedTemplates();
    }, []);

    const loadSavedTemplates = () => {
        const saved = localStorage.getItem('customReportTemplates');
        if (saved) {
            setSavedTemplates(JSON.parse(saved));
        }
    };

    const saveTemplate = () => {
        if (!reportName.trim()) {
            alert('Please enter a report name');
            return;
        }

        const template: ReportTemplate = {
            name: reportName,
            sections,
            filters,
        };

        const updated = [...savedTemplates, template];
        localStorage.setItem('customReportTemplates', JSON.stringify(updated));
        setSavedTemplates(updated);
        alert('Template saved successfully!');
    };

    const loadTemplate = (template: ReportTemplate) => {
        setReportName(template.name);
        setSections(template.sections);
        setFilters(template.filters);
    };

    const addSection = (type: 'table' | 'chart' | 'summary') => {
        const newSection: ReportSection = {
            id: `section-${Date.now()}`,
            type,
            title: `${type.charAt(0).toUpperCase() + type.slice(1)} Section ${sections.length + 1}`,
            metrics: [],
            chartType: type === 'chart' ? 'bar' : undefined,
            position: sections.length,
        };
        setSections([...sections, newSection]);
        setSelectedSection(newSection.id);
    };

    const removeSection = (sectionId: string) => {
        setSections(sections.filter((s) => s.id !== sectionId));
        if (selectedSection === sectionId) {
            setSelectedSection(null);
        }
    };

    const addMetricToSection = (sectionId: string, metric: Metric) => {
        const section = sections.find((s) => s.id === sectionId);
        if (!section) return;

        const selectedMetric: SelectedMetric = {
            ...metric,
            position: section.metrics.length,
        };

        const updatedSections = sections.map((s) =>
            s.id === sectionId
                ? { ...s, metrics: [...s.metrics, selectedMetric] }
                : s
        );
        setSections(updatedSections);
    };

    const removeMetricFromSection = (sectionId: string, metricId: string) => {
        const updatedSections = sections.map((s) =>
            s.id === sectionId
                ? { ...s, metrics: s.metrics.filter((m) => m.id !== metricId) }
                : s
        );
        setSections(updatedSections);
    };

    const updateMetricConfig = (sectionId: string, metricId: string, config: Partial<SelectedMetric>) => {
        const updatedSections = sections.map((s) =>
            s.id === sectionId
                ? {
                      ...s,
                      metrics: s.metrics.map((m) =>
                          m.id === metricId ? { ...m, ...config } : m
                      ),
                  }
                : s
        );
        setSections(updatedSections);
    };

    const generateReport = async () => {
        if (sections.length === 0) {
            alert('Please add at least one section to the report');
            return;
        }

        setLoading(true);
        try {
            const url = buildApiUrl('/api/hospital/reports/custom');
            const token = getAuthToken();
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    name: reportName || 'Custom Report',
                    sections,
                    filters,
                }),
            });

            const data = await response.json();
            setPreviewData(data);
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const exportReport = async (format: 'json' | 'excel' | 'pdf') => {
        if (!previewData) {
            alert('Please generate the report first');
            return;
        }

        try {
            const url = buildApiUrl('/api/hospital/reports/custom/export');
            const token = getAuthToken();
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    report: previewData,
                    format,
                }),
            });

            if (format === 'excel' || format === 'pdf') {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${reportName || 'custom-report'}-${Date.now()}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } else {
                const data = await response.json();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${reportName || 'custom-report'}-${Date.now()}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            }
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Failed to export report');
        }
    };

    const selectedSectionData = sections.find((s) => s.id === selectedSection);
    const metricsByCategory = availableMetricsList.reduce((acc, metric) => {
        if (!acc[metric.category]) {
            acc[metric.category] = [];
        }
        acc[metric.category].push(metric);
        return acc;
    }, {} as Record<string, Metric[]>);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Custom Report Builder</h1>
                    <p className={styles.subtitle}>
                        Build custom reports by selecting metrics, grouping data, and creating visual layouts
                    </p>
                </div>
                <div className={styles.headerActions}>
                    <input
                        type="text"
                        placeholder="Report Name"
                        value={reportName}
                        onChange={(e) => setReportName(e.target.value)}
                        className={styles.reportNameInput}
                    />
                    <button onClick={saveTemplate} className={styles.saveButton}>
                        <Save className={styles.icon} />
                        Save Template
                    </button>
                </div>
            </div>

            <div className={styles.layout}>
                {/* Left Sidebar - Available Metrics */}
                <div className={styles.sidebar}>
                    <h3 className={styles.sidebarTitle}>Available Metrics</h3>
                    <div className={styles.metricsList}>
                        {Object.entries(metricsByCategory).map(([category, metrics]) => (
                            <div key={category} className={styles.categoryGroup}>
                                <div className={styles.categoryHeader}>{category}</div>
                                {metrics.map((metric) => (
                                    <div
                                        key={metric.id}
                                        className={styles.metricItem}
                                        draggable
                                        onDragStart={(e) => {
                                            e.dataTransfer.setData('metric', JSON.stringify(metric));
                                        }}
                                    >
                                        <GripVertical className={styles.dragHandle} />
                                        <span>{metric.name}</span>
                                        {metric.aggregation && (
                                            <span className={styles.aggregationBadge}>
                                                {metric.aggregation}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Center - Report Builder */}
                <div className={styles.builder}>
                    <div className={styles.builderHeader}>
                        <h3>Report Sections</h3>
                        <div className={styles.sectionButtons}>
                            <button
                                onClick={() => addSection('table')}
                                className={styles.addButton}
                            >
                                <Plus className={styles.icon} />
                                Add Table
                            </button>
                            <button
                                onClick={() => addSection('chart')}
                                className={styles.addButton}
                            >
                                <Plus className={styles.icon} />
                                Add Chart
                            </button>
                            <button
                                onClick={() => addSection('summary')}
                                className={styles.addButton}
                            >
                                <Plus className={styles.icon} />
                                Add Summary
                            </button>
                        </div>
                    </div>

                    <div className={styles.sectionsList}>
                        {sections.map((section) => (
                            <div
                                key={section.id}
                                className={`${styles.sectionCard} ${
                                    selectedSection === section.id ? styles.selected : ''
                                }`}
                                onClick={() => setSelectedSection(section.id)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    const metricData = e.dataTransfer.getData('metric');
                                    if (metricData) {
                                        const metric = JSON.parse(metricData);
                                        addMetricToSection(section.id, metric);
                                    }
                                }}
                                onDragOver={(e) => e.preventDefault()}
                            >
                                <div className={styles.sectionHeader}>
                                    <div className={styles.sectionTitle}>
                                        <GripVertical className={styles.dragHandle} />
                                        <input
                                            type="text"
                                            value={section.title}
                                            onChange={(e) => {
                                                const updated = sections.map((s) =>
                                                    s.id === section.id
                                                        ? { ...s, title: e.target.value }
                                                        : s
                                                );
                                                setSections(updated);
                                            }}
                                            className={styles.titleInput}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                        <span className={styles.sectionType}>{section.type}</span>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeSection(section.id);
                                        }}
                                        className={styles.removeButton}
                                    >
                                        <X className={styles.icon} />
                                    </button>
                                </div>

                                <div className={styles.metricsInSection}>
                                    {section.metrics.length === 0 ? (
                                        <div className={styles.emptyState}>
                                            Drag metrics here or select from sidebar
                                        </div>
                                    ) : (
                                        section.metrics.map((metric) => (
                                            <div key={metric.id} className={styles.selectedMetric}>
                                                <span>{metric.name}</span>
                                                <div className={styles.metricControls}>
                                                    {metric.aggregation && (
                                                        <select
                                                            value={metric.aggregation}
                                                            onChange={(e) =>
                                                                updateMetricConfig(
                                                                    section.id,
                                                                    metric.id,
                                                                    {
                                                                        aggregation: e.target
                                                                            .value as any,
                                                                    }
                                                                )
                                                            }
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <option value="sum">Sum</option>
                                                            <option value="avg">Average</option>
                                                            <option value="count">Count</option>
                                                            <option value="min">Min</option>
                                                            <option value="max">Max</option>
                                                        </select>
                                                    )}
                                                    <select
                                                        value={metric.groupBy || 'none'}
                                                        onChange={(e) =>
                                                            updateMetricConfig(
                                                                section.id,
                                                                metric.id,
                                                                { groupBy: e.target.value }
                                                            )
                                                        }
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        {groupByOptions.map((opt) => (
                                                            <option key={opt.value} value={opt.value}>
                                                                {opt.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            removeMetricFromSection(
                                                                section.id,
                                                                metric.id
                                                            );
                                                        }}
                                                        className={styles.removeMetricButton}
                                                    >
                                                        <X className={styles.icon} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                {section.type === 'chart' && (
                                    <div className={styles.chartConfig}>
                                        <label>Chart Type:</label>
                                        <select
                                            value={section.chartType || 'bar'}
                                            onChange={(e) => {
                                                const updated = sections.map((s) =>
                                                    s.id === section.id
                                                        ? {
                                                              ...s,
                                                              chartType: e.target.value as any,
                                                          }
                                                        : s
                                                );
                                                setSections(updated);
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <option value="bar">Bar Chart</option>
                                            <option value="line">Line Chart</option>
                                            <option value="pie">Pie Chart</option>
                                            <option value="area">Area Chart</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {sections.length === 0 && (
                        <div className={styles.emptyBuilder}>
                            <p>No sections added yet. Click "Add Table", "Add Chart", or "Add Summary" to get started.</p>
                        </div>
                    )}
                </div>

                {/* Right Sidebar - Filters & Actions */}
                <div className={styles.rightSidebar}>
                    <div className={styles.filtersPanel}>
                        <h3>Filters</h3>
                        <div className={styles.filterGroup}>
                            <label>Start Date</label>
                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) =>
                                    setFilters({ ...filters, startDate: e.target.value })
                                }
                            />
                        </div>
                        <div className={styles.filterGroup}>
                            <label>End Date</label>
                            <input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) =>
                                    setFilters({ ...filters, endDate: e.target.value })
                                }
                            />
                        </div>
                    </div>

                    <div className={styles.actionsPanel}>
                        <h3>Actions</h3>
                        <button
                            onClick={generateReport}
                            disabled={loading || sections.length === 0}
                            className={styles.generateButton}
                        >
                            <Eye className={styles.icon} />
                            {loading ? 'Generating...' : 'Generate Preview'}
                        </button>
                        {previewData && (
                            <>
                                <button
                                    onClick={() => exportReport('json')}
                                    className={styles.exportButton}
                                >
                                    <Download className={styles.icon} />
                                    Export JSON
                                </button>
                                <button
                                    onClick={() => exportReport('excel')}
                                    className={styles.exportButton}
                                >
                                    <Download className={styles.icon} />
                                    Export Excel
                                </button>
                                <button
                                    onClick={() => exportReport('pdf')}
                                    className={styles.exportButton}
                                >
                                    <Download className={styles.icon} />
                                    Export PDF
                                </button>
                            </>
                        )}
                    </div>

                    {savedTemplates.length > 0 && (
                        <div className={styles.templatesPanel}>
                            <h3>Saved Templates</h3>
                            <div className={styles.templatesList}>
                                {savedTemplates.map((template, index) => (
                                    <div key={index} className={styles.templateItem}>
                                        <span>{template.name}</span>
                                        <button
                                            onClick={() => loadTemplate(template)}
                                            className={styles.loadButton}
                                        >
                                            Load
                                        </button>
                                        <button
                                            onClick={() => {
                                                const updated = savedTemplates.filter(
                                                    (_, i) => i !== index
                                                );
                                                localStorage.setItem(
                                                    'customReportTemplates',
                                                    JSON.stringify(updated)
                                                );
                                                setSavedTemplates(updated);
                                            }}
                                            className={styles.deleteButton}
                                        >
                                            <Trash2 className={styles.icon} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {previewData && (
                <div className={styles.preview}>
                    <h3>Report Preview</h3>
                    <div className={styles.previewContent}>
                        <pre>{JSON.stringify(previewData, null, 2)}</pre>
                    </div>
                </div>
            )}
        </div>
    );
}
