'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, TrendingUp, Clock, ChevronRight, CheckCircle } from 'lucide-react';
import EmptyState from '@/components/dashboard/EmptyState';

interface Stats {
    expiringSoon: number;
    overdueFollowUps: number;
}

interface HotLead {
    id: string;
    name: string;
    treatmentType: string;
    score: number;
}

export default function TaskWidget() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [hotLeads, setHotLeads] = useState<HotLead[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch stats for badges
                const statsRes = await fetch('/api/hospital/leads/stats');
                if (statsRes.ok) {
                    const data = await statsRes.json();
                    setStats(data.stats);
                }

                // Fetch hottest leads
                const leadsRes = await fetch('/api/hospital/leads?temperature=HOT&status=NEW&limit=3');
                if (leadsRes.ok) {
                    const data = await leadsRes.json();
                    setHotLeads(data.leads?.slice(0, 3) || []);
                }
            } catch (error) {
                console.error('Error fetching tasks:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow p-6 h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const hasUrgentItems = (stats?.expiringSoon || 0) > 0 || (stats?.overdueFollowUps || 0) > 0;

    return (
        <div className="bg-white rounded-lg shadow p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    Urgent Attention
                </h3>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto">
                {/* Alert Badges */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-100 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-bold text-orange-600">{stats?.overdueFollowUps || 0}</span>
                        <span className="text-xs text-orange-800 font-medium">Overdue Follow-ups</span>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-bold text-yellow-600">{stats?.expiringSoon || 0}</span>
                        <span className="text-xs text-yellow-800 font-medium">Expiring Quotes</span>
                    </div>
                </div>

                {/* Hot Leads List */}
                <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">New Hot Leads</h4>
                    {hotLeads.length === 0 ? (
                        <p className="text-sm text-gray-400 italic text-center py-2">No new hot leads</p>
                    ) : (
                        <div className="space-y-2">
                            {hotLeads.map(lead => (
                                <a
                                    key={lead.id}
                                    href={`/hospital/leads/${lead.id}`}
                                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg group border border-transparent hover:border-gray-100 transition-all"
                                >
                                    <div>
                                        <div className="text-sm font-medium text-gray-900">{lead.name || 'Unknown Lead'}</div>
                                        <div className="text-xs text-gray-500">{lead.treatmentType}</div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                            {lead.score}
                                        </span>
                                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500" />
                                    </div>
                                </a>
                            ))}
                        </div>
                    )}
                </div>

                {!hasUrgentItems && hotLeads.length === 0 && (
                    <div className="h-full flex items-center justify-center py-4">
                        <EmptyState
                            icon={<CheckCircle size={32} className="text-green-500" />}
                            title="All Caught Up!"
                            description="You have no urgent tasks or overdue follow-ups. Great job staying on top of everything! New urgent items will appear here as they come up."
                            variant="success"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
