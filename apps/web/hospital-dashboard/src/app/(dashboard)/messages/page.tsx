'use client';

import { MessageSquare } from 'lucide-react';

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
        <p className="mt-1 text-sm text-gray-600">Communicate with patients and team</p>
      </div>
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Messages coming soon</p>
      </div>
    </div>
  );
}
