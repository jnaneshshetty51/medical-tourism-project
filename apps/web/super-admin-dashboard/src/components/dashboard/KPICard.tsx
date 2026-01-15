'use client';

import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { clsx } from 'clsx';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  iconColor?: string;
  trend?: 'up' | 'down';
}

export function KPICard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  iconColor = 'text-primary',
  trend,
}: KPICardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
          {change !== undefined && (
            <div className="mt-2 flex items-center gap-2">
              {trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-success" />
              ) : trend === 'down' ? (
                <TrendingDown className="h-4 w-4 text-danger" />
              ) : null}
              <span
                className={clsx(
                  'text-sm font-medium',
                  trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-gray-600'
                )}
              >
                {change > 0 ? '+' : ''}
                {change}%
              </span>
              {changeLabel && (
                <span className="text-sm text-gray-500">{changeLabel}</span>
              )}
            </div>
          )}
        </div>
        <div className={clsx('rounded-lg p-3', iconColor.replace('text-', 'bg-').replace('-', '-') + ' bg-opacity-10')}>
          <Icon className={clsx('h-6 w-6', iconColor)} />
        </div>
      </div>
    </div>
  );
}
