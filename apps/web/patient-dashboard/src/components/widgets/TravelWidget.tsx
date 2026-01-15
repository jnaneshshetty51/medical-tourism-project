'use client';

import { Plane, MapPin, Calendar } from 'lucide-react';
import { DashboardWidget } from './DashboardWidget';
import { TravelStatus } from '@/lib/api/dashboard';
import { format, parseISO } from 'date-fns';

interface TravelWidgetProps {
  travelStatus: TravelStatus[];
  onClick?: () => void;
}

export function TravelWidget({ travelStatus, onClick }: TravelWidgetProps) {
  const activeTravel = travelStatus[0];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'BOOKED':
        return 'text-blue-600 bg-blue-100';
      case 'IN_TRANSIT':
        return 'text-yellow-600 bg-yellow-100';
      case 'COMPLETED':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <DashboardWidget
      title="Travel Status"
      icon={Plane}
      iconColor="text-indigo-600"
      href="/travel"
      onClick={onClick}
    >
      {!activeTravel ? (
        <p className="text-sm text-gray-500">No travel plans</p>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-indigo-600" />
            <span className="text-sm font-medium text-gray-900">{activeTravel.destination}</span>
          </div>
          <div className="space-y-2">
            {activeTravel.departureDate && (
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Calendar className="h-3 w-3" />
                <span>
                  Departure: {format(parseISO(activeTravel.departureDate), 'MMM dd, yyyy')}
                </span>
              </div>
            )}
            {activeTravel.returnDate && (
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Calendar className="h-3 w-3" />
                <span>Return: {format(parseISO(activeTravel.returnDate), 'MMM dd, yyyy')}</span>
              </div>
            )}
            {activeTravel.flightDetails && (
              <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                <p className="font-medium text-gray-900">{activeTravel.flightDetails.flightNumber}</p>
                <p className="text-gray-600">{activeTravel.flightDetails.departure}</p>
              </div>
            )}
          </div>
          <div className="pt-2 border-t border-gray-200">
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                activeTravel.status
              )}`}
            >
              {activeTravel.status.replace('_', ' ')}
            </span>
          </div>
        </div>
      )}
    </DashboardWidget>
  );
}
