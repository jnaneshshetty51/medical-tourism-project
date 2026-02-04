'use client';

import { DollarSign } from 'lucide-react';

export default function FinancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Finance</h1>
        <p className="mt-1 text-sm text-gray-600">View financial transactions and payments</p>
      </div>
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Finance management coming soon</p>
      </div>
    </div>
  );
}
