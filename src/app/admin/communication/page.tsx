'use client';

import { CampaignManager } from '@/components/communication/CampaignManager';

export default function CommunicationPage() {
    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Communication Center</h1>
                <p className="text-gray-500">Manage email campaigns and automated notifications.</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <CampaignManager />
            </div>
        </div>
    );
}
