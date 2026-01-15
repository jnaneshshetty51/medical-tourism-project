'use client';

import { DollarSign, AlertCircle } from 'lucide-react';
import { DashboardWidget } from './DashboardWidget';
import { Payment } from '@/lib/api/dashboard';
import { format, parseISO, isPast } from 'date-fns';

interface PaymentsWidgetProps {
  payments: Payment[];
  onClick?: () => void;
}

export function PaymentsWidget({ payments, onClick }: PaymentsWidgetProps) {
  const pendingPayments = payments.filter((p) => p.status === 'PENDING');
  const overduePayments = payments.filter((p) => p.status === 'OVERDUE');
  const totalDue = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardWidget
      title="Payments Due"
      icon={DollarSign}
      iconColor="text-green-600"
      badge={pendingPayments.length > 0 ? pendingPayments.length : undefined}
      href="/payments"
      onClick={onClick}
    >
      {pendingPayments.length === 0 ? (
        <p className="text-sm text-gray-500">No pending payments</p>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-600">Total Due</span>
              <span className="text-lg font-bold text-gray-900">
                ${totalDue.toLocaleString()} USD
              </span>
            </div>
            {overduePayments.length > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-xs text-red-600 font-medium">
                  {overduePayments.length} overdue
                </span>
              </div>
            )}
          </div>
          <div className="space-y-2">
            {pendingPayments.slice(0, 2).map((payment) => {
              const isOverdue = isPast(parseISO(payment.dueDate));
              return (
                <div
                  key={payment.id}
                  className={`flex items-center justify-between p-2 rounded ${
                    isOverdue ? 'bg-red-50' : 'bg-gray-50'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">
                      {payment.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      Due: {format(parseISO(payment.dueDate), 'MMM dd')}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 ml-2">
                    ${payment.amount.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </DashboardWidget>
  );
}
