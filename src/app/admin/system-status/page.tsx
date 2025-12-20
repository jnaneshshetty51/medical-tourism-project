'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, XCircle, ExternalLink } from 'lucide-react';

type CheckStatus = 'OK' | 'WARNING' | 'ERROR';

interface SystemCheck {
    status: CheckStatus;
    details: Record<string, any>;
}

interface SystemStatus {
    overall: 'READY' | 'NOT_READY' | 'WARNING';
    checks: {
        payments: SystemCheck;
        notifications: SystemCheck;
        dashboards: SystemCheck;
        testCase: SystemCheck;
    };
    lastChecked: string;
}

export default function SystemStatusPage() {
    const [status, setStatus] = useState<SystemStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStatus = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/admin/system-status');

            if (!response.ok) {
                throw new Error('Failed to fetch system status');
            }

            const data = await response.json();
            setStatus(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    const StatusIcon = ({ status }: { status: CheckStatus }) => {
        if (status === 'OK') return <CheckCircle2 className="w-6 h-6 text-green-600" />;
        if (status === 'WARNING') return <AlertTriangle className="w-6 h-6 text-yellow-600" />;
        return <XCircle className="w-6 h-6 text-red-600" />;
    };

    const StatusBadge = ({ status }: { status: CheckStatus }) => {
        const config = {
            OK: { label: 'Passing', className: 'bg-green-100 text-green-800' },
            WARNING: { label: 'Warning', className: 'bg-yellow-100 text-yellow-800' },
            ERROR: { label: 'Failed', className: 'bg-red-100 text-red-800' },
        };

        const { label, className } = config[status];

        return (
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${className}`}>
                {label}
            </span>
        );
    };

    const CheckCard = ({
        title,
        description,
        status,
        details,
        actionLabel,
        actionHref
    }: {
        title: string;
        description: string;
        status: CheckStatus;
        details: Record<string, any>;
        actionLabel?: string;
        actionHref?: string;
    }) => (
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                    <StatusIcon status={status} />
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{description}</p>
                    </div>
                </div>
                <StatusBadge status={status} />
            </div>

            <div className="mt-4 space-y-2 pl-9">
                {Object.entries(details).map(([key, value]) => {
                    if (key === 'error') return null;
                    const displayValue = value === null ? 'None' :
                        typeof value === 'boolean' ? (value ? 'Yes' : 'No') :
                            value instanceof Date ? value.toLocaleString() :
                                typeof value === 'string' && value.includes('T') ? new Date(value).toLocaleString() :
                                    String(value);

                    return (
                        <div key={key} className="flex justify-between text-sm">
                            <span className="text-gray-600 capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}:
                            </span>
                            <span className="font-medium text-gray-900">{displayValue}</span>
                        </div>
                    );
                })}
            </div>

            {status !== 'OK' && actionLabel && actionHref && (
                <div className="mt-4 pl-9">
                    <a
                        href={actionHref}
                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                        {actionLabel}
                        <ExternalLink className="w-4 h-4" />
                    </a>
                </div>
            )}
        </div>
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-8">
                <div className="max-w-5xl mx-auto">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                        <h3 className="text-red-800 font-semibold">Error Loading System Status</h3>
                        <p className="text-red-600 mt-2">{error}</p>
                        <button
                            onClick={fetchStatus}
                            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!status) return null;

    const overallConfig = {
        READY: {
            icon: CheckCircle2,
            label: 'System Ready for Production',
            className: 'bg-green-50 border-green-200 text-green-900',
            iconColor: 'text-green-600',
        },
        WARNING: {
            icon: AlertTriangle,
            label: 'System Ready with Warnings',
            className: 'bg-yellow-50 border-yellow-200 text-yellow-900',
            iconColor: 'text-yellow-600',
        },
        NOT_READY: {
            icon: XCircle,
            label: 'System NOT Ready for Production',
            className: 'bg-red-50 border-red-200 text-red-900',
            iconColor: 'text-red-600',
        },
    };

    const overall = overallConfig[status.overall];
    const OverallIcon = overall.icon;

    const passingChecks = Object.values(status.checks).filter(check => check.status === 'OK').length;
    const totalChecks = Object.keys(status.checks).length;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">System Readiness</h1>
                            <p className="text-gray-600 mt-2">Pre-launch system health verification</p>
                        </div>
                        <button
                            onClick={fetchStatus}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Overall Status */}
                <div className={`rounded-lg border-2 p-6 mb-8 ${overall.className}`}>
                    <div className="flex items-center gap-4">
                        <OverallIcon className={`w-12 h-12 ${overall.iconColor}`} />
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold">{overall.label}</h2>
                            <p className="text-sm mt-1">
                                {passingChecks} of {totalChecks} checks passing
                            </p>
                        </div>
                    </div>
                </div>

                {/* Checks Grid */}
                <div className="space-y-4">
                    <CheckCard
                        title="Payment Configuration"
                        description="Verify payment gateway setup and recent transactions"
                        status={status.checks.payments.status}
                        details={status.checks.payments.details}
                        actionLabel="Configure Payment Settings"
                        actionHref="/admin/settings/integrations"
                    />

                    <CheckCard
                        title="Notifications Enabled"
                        description="Email service and notification delivery status"
                        status={status.checks.notifications.status}
                        details={status.checks.notifications.details}
                        actionLabel="Configure Email Settings"
                        actionHref="/admin/settings/integrations"
                    />

                    <CheckCard
                        title="Dashboards Active"
                        description="Database connectivity and system responsiveness"
                        status={status.checks.dashboards.status}
                        details={status.checks.dashboards.details}
                    />

                    <CheckCard
                        title="Test Case Completed"
                        description="End-to-end workflow verification with real data"
                        status={status.checks.testCase.status}
                        details={status.checks.testCase.details}
                        actionLabel="Create Test Case"
                        actionHref="/admin/cases"
                    />
                </div>

                {/* Footer */}
                <div className="mt-8 text-center text-sm text-gray-500">
                    Last checked: {new Date(status.lastChecked).toLocaleString()}
                </div>
            </div>
        </div>
    );
}
