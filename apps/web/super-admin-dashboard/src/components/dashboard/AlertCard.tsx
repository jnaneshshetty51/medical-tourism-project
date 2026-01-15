'use client';

import { AlertTriangle, Clock, Shield, DollarSign, LucideIcon } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { clsx } from 'clsx';

export type AlertType = 'SLA_VIOLATION' | 'COMPLICATION' | 'PAYMENT_DISPUTE' | 'COMPLIANCE_RISK';
export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  caseId?: string;
  hospitalId?: string;
}

interface AlertCardProps {
  alert: Alert;
  onClick?: () => void;
}

const alertIcons: Record<AlertType, LucideIcon> = {
  SLA_VIOLATION: Clock,
  COMPLICATION: AlertTriangle,
  PAYMENT_DISPUTE: DollarSign,
  COMPLIANCE_RISK: Shield,
};

const severityColors: Record<AlertSeverity, string> = {
  LOW: 'bg-blue-100 text-blue-800 border-blue-200',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  HIGH: 'bg-orange-100 text-orange-800 border-orange-200',
  CRITICAL: 'bg-red-100 text-red-800 border-red-200',
};

export function AlertCard({ alert, onClick }: AlertCardProps) {
  const Icon = alertIcons[alert.type];
  const severityColor = severityColors[alert.severity];

  return (
    <div
      onClick={onClick}
      className={clsx(
        'rounded-lg border-l-4 p-4 cursor-pointer transition-colors hover:bg-gray-50',
        severityColor
      )}
    >
      <div className="flex items-start gap-3">
        <div className={clsx('rounded-lg p-2', severityColor.replace('bg-', 'bg-').replace('-100', '-50'))}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-semibold text-gray-900">{alert.title}</h4>
            <span className={clsx('px-2 py-1 rounded text-xs font-medium', severityColor)}>
              {alert.severity}
            </span>
          </div>
          <p className="text-sm text-gray-600 mb-2">{alert.message}</p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>{formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}</span>
            {alert.caseId && <span>Case #{alert.caseId}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
