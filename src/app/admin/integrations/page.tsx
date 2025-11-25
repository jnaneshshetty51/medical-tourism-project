'use client';

import { IntegrationCard } from '@/components/integrations/IntegrationCard';

export default function IntegrationsPage() {
    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
                <p className="text-gray-500">Connect with external tools and services.</p>
            </div>

            <div className="max-w-4xl">
                <IntegrationCard />
            </div>
        </div>
    );
}
