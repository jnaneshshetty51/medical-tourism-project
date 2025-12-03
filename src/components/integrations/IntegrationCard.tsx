'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Settings, Trash2, Plus, X, Webhook, Calendar, Mail, CreditCard, AlertCircle, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import styles from './IntegrationCard.module.css';

interface WebhookEndpoint {
    id: string;
    url: string;
    events: string;
    isActive: boolean;
}

interface IntegrationStatus {
    name: string;
    type: string;
    status: 'connected' | 'disconnected' | 'error';
    icon: React.ReactNode;
    description: string;
    lastChecked?: string;
}

export function IntegrationCard() {
    const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [testingIntegration, setTestingIntegration] = useState<string | null>(null);
    const [testResults, setTestResults] = useState<Record<string, { success: boolean; message: string }>>({});

    // Form state
    const [url, setUrl] = useState('');
    const [events, setEvents] = useState<string[]>(['case.created']);
    const [secret, setSecret] = useState('');

    // Integration statuses
    const [integrations] = useState<IntegrationStatus[]>([
        {
            name: 'Payment Gateway',
            type: 'razorpay',
            status: 'connected',
            icon: <CreditCard className={styles.integrationIcon} />,
            description: 'Process payments securely via Razorpay',
        },
        {
            name: 'Email Service',
            type: 'email',
            status: 'connected',
            icon: <Mail className={styles.integrationIcon} />,
            description: 'Send emails via Resend API',
        },
        {
            name: 'Google Calendar',
            type: 'calendar',
            status: 'disconnected',
            icon: <Calendar className={styles.integrationIcon} />,
            description: 'Sync appointments automatically',
        },
    ]);

    useEffect(() => {
        fetchWebhooks();
    }, []);

    const fetchWebhooks = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/integrations/webhooks');
            if (res.ok) {
                const data = await res.json();
                setWebhooks(data.webhooks || []);
            }
        } catch (error) {
            console.error('Error fetching webhooks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/integrations/webhooks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, events, secret })
            });

            if (res.ok) {
                setShowForm(false);
                setUrl('');
                setSecret('');
                setEvents(['case.created']);
                fetchWebhooks();
            }
        } catch (error) {
            console.error('Error creating webhook:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this webhook?')) return;
        try {
            await fetch(`/api/integrations/webhooks?id=${id}`, { method: 'DELETE' });
            fetchWebhooks();
        } catch (error) {
            console.error('Error deleting webhook:', error);
        }
    };

    const testIntegration = async (type: string) => {
        setTestingIntegration(type);
        try {
            const res = await fetch('/api/admin/integrations/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type })
            });

            const data = await res.json();
            setTestResults({
                ...testResults,
                [type]: {
                    success: data.success || false,
                    message: data.message || 'Test completed'
                }
            });
        } catch (error) {
            setTestResults({
                ...testResults,
                [type]: {
                    success: false,
                    message: 'Test failed: ' + (error instanceof Error ? error.message : 'Unknown error')
                }
            });
        } finally {
            setTestingIntegration(null);
        }
    };

    return (
        <div className={styles.container}>
            {/* Integration Status Cards */}
            <div className={styles.integrationsGrid}>
                {integrations.map((integration) => (
                    <div key={integration.type} className={styles.integrationCard}>
                        <div className={styles.integrationHeader}>
                            <div className={styles.integrationIconWrapper}>
                                {integration.icon}
                            </div>
                            <div className={styles.integrationInfo}>
                                <h3 className={styles.integrationName}>{integration.name}</h3>
                                <p className={styles.integrationDescription}>{integration.description}</p>
                            </div>
                            <div className={styles.integrationStatus}>
                                <span className={`${styles.statusBadge} ${
                                    integration.status === 'connected' ? styles.statusConnected :
                                    integration.status === 'error' ? styles.statusError :
                                    styles.statusDisconnected
                                }`}>
                                    {integration.status === 'connected' && <CheckCircle2 className={styles.statusIcon} />}
                                    {integration.status === 'error' && <AlertCircle className={styles.statusIcon} />}
                                    {integration.status === 'disconnected' && <Clock className={styles.statusIcon} />}
                                    {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                                </span>
                            </div>
                        </div>
                        {testResults[integration.type] && (
                            <div className={`${styles.testResult} ${
                                testResults[integration.type].success ? styles.testSuccess : styles.testError
                            }`}>
                                {testResults[integration.type].success ? (
                                    <CheckCircle className={styles.testIcon} />
                                ) : (
                                    <XCircle className={styles.testIcon} />
                                )}
                                <span>{testResults[integration.type].message}</span>
                            </div>
                        )}
                        <div className={styles.integrationActions}>
                            {(integration.type === 'razorpay' || integration.type === 'email') && (
                                <button
                                    onClick={() => testIntegration(integration.type)}
                                    disabled={testingIntegration === integration.type}
                                    className={styles.testBtn}
                                >
                                    {testingIntegration === integration.type ? (
                                        <>
                                            <RefreshCw className={styles.btnIcon} />
                                            Testing...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className={styles.btnIcon} />
                                            Test Connection
                                        </>
                                    )}
                                </button>
                            )}
                            <button className={styles.configureBtn}>
                                <Settings className={styles.btnIcon} />
                                Configure
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Webhooks Section */}
            <div className={styles.webhooksCard}>
                <div className={styles.webhooksHeader}>
                    <div className={styles.webhooksHeaderContent}>
                        <Webhook className={styles.webhooksIcon} />
                        <div>
                            <h3 className={styles.webhooksTitle}>Webhooks</h3>
                            <p className={styles.webhooksDescription}>Push data to external systems (HMS, CRM, Accounting)</p>
                        </div>
                    </div>
                    <button
                        onClick={() => { setShowForm(!showForm); if (!webhooks.length) fetchWebhooks(); }}
                        className={styles.addBtn}
                    >
                        {showForm ? (
                            <>
                                <X className={styles.btnIcon} />
                                Cancel
                            </>
                        ) : (
                            <>
                                <Plus className={styles.btnIcon} />
                                Add Endpoint
                            </>
                        )}
                    </button>
                </div>

                {showForm && (
                    <form onSubmit={handleCreate} className={styles.webhookForm}>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Endpoint URL</label>
                            <input
                                type="url"
                                required
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                className={styles.formInput}
                                placeholder="https://api.example.com/webhook"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Events (comma-separated)</label>
                            <input
                                type="text"
                                value={events.join(', ')}
                                onChange={(e) => setEvents(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                                className={styles.formInput}
                                placeholder="case.created, payment.success"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.formLabel}>Secret (Optional)</label>
                            <input
                                type="text"
                                value={secret}
                                onChange={(e) => setSecret(e.target.value)}
                                className={styles.formInput}
                                placeholder="Webhook secret for verification"
                            />
                        </div>
                        <div className={styles.formActions}>
                            <button type="submit" className={styles.submitBtn}>
                                Save Webhook
                            </button>
                        </div>
                    </form>
                )}

                <div className={styles.webhooksList}>
                    <div className={styles.webhooksListHeader}>
                        <h4 className={styles.listTitle}>Configured Webhooks</h4>
                        <button onClick={fetchWebhooks} className={styles.refreshBtn} disabled={loading}>
                            <RefreshCw className={`${styles.btnIcon} ${loading ? styles.spinning : ''}`} />
                            Refresh
                        </button>
                    </div>
                    {loading && webhooks.length === 0 ? (
                        <div className={styles.loadingState}>
                            <div className={styles.loadingSpinner}></div>
                            <p>Loading webhooks...</p>
                        </div>
                    ) : webhooks.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Webhook className={styles.emptyIcon} />
                            <h4>No webhooks configured</h4>
                            <p>Add a webhook endpoint to start receiving events</p>
                        </div>
                    ) : (
                        <div className={styles.webhooksItems}>
                            {webhooks.map((wh) => (
                                <div key={wh.id} className={styles.webhookItem}>
                                    <div className={styles.webhookInfo}>
                                        <p className={styles.webhookUrl}>{wh.url}</p>
                                        <p className={styles.webhookEvents}>{wh.events}</p>
                                    </div>
                                    <div className={styles.webhookActions}>
                                        <span className={`${styles.webhookStatus} ${
                                            wh.isActive ? styles.webhookActive : styles.webhookInactive
                                        }`}>
                                            {wh.isActive ? (
                                                <>
                                                    <CheckCircle2 className={styles.statusIcon} />
                                                    Active
                                                </>
                                            ) : (
                                                <>
                                                    <XCircle className={styles.statusIcon} />
                                                    Inactive
                                                </>
                                            )}
                                        </span>
                                        <button
                                            onClick={() => handleDelete(wh.id)}
                                            className={styles.deleteBtn}
                                            title="Delete webhook"
                                        >
                                            <Trash2 className={styles.actionIcon} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
