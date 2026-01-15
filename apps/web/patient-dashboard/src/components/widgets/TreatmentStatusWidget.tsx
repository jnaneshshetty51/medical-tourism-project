'use client';

import { Activity, ArrowRight } from 'lucide-react';
import { DashboardWidget } from './DashboardWidget';
import { TreatmentStatus } from '@/lib/api/dashboard';

interface TreatmentStatusWidgetProps {
  treatments: TreatmentStatus[];
  onClick?: () => void;
}

export function TreatmentStatusWidget({ treatments, onClick }: TreatmentStatusWidgetProps) {
  const activeTreatment = treatments[0];

  return (
    <DashboardWidget
      title="Treatment Status"
      icon={Activity}
      iconColor="text-green-600"
      href="/cases"
      onClick={onClick}
    >
      {!activeTreatment ? (
        <p className="text-sm text-gray-500">No active treatments</p>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-900">
                {activeTreatment.treatmentType}
              </span>
              <span className="text-sm text-gray-500">{activeTreatment.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all"
                style={{ width: `${activeTreatment.progress}%` }}
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">Current Stage:</span>
              <span className="font-medium text-gray-900">{activeTreatment.currentStage}</span>
            </div>
            {activeTreatment.nextStep && (
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <ArrowRight className="h-3 w-3" />
                <span>{activeTreatment.nextStep}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardWidget>
  );
}
