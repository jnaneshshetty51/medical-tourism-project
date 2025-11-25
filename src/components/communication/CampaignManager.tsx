'use client';

import { useState, useEffect } from 'react';
import { Send, Plus, Users, Mail } from 'lucide-react';

interface Campaign {
    id: string;
    name: string;
    subject: string;
    targetRole: string;
    status: string;
    sentAt: string | null;
    logs: any[];
}

export function CampaignManager() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form state
    const [name, setName] = useState('');
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');
    const [targetRole, setTargetRole] = useState('PATIENT');

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async () => {
        try {
            const res = await fetch('/api/communication/campaigns');
            if (res.ok) {
                const data = await res.json();
                setCampaigns(data.campaigns);
            }
        } catch (error) {
            console.error('Error fetching campaigns:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/communication/campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'CREATE',
                    name,
                    subject,
                    content,
                    targetRole
                })
            });

            if (res.ok) {
                setShowForm(false);
                setName('');
                setSubject('');
                setContent('');
                fetchCampaigns();
            }
        } catch (error) {
            console.error('Error creating campaign:', error);
        }
    };

    const handleSend = async (campaignId: string) => {
        if (!confirm('Are you sure you want to send this campaign?')) return;

        try {
            const res = await fetch('/api/communication/campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'SEND',
                    campaignId
                })
            });

            if (res.ok) {
                alert('Campaign sent successfully!');
                fetchCampaigns();
            }
        } catch (error) {
            console.error('Error sending campaign:', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">Email Campaigns</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    <Plus className="w-4 h-4" />
                    New Campaign
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow border border-blue-100">
                    <h3 className="font-medium mb-4">Create New Campaign</h3>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Campaign Name</label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                    placeholder="e.g. Monthly Newsletter"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Target Audience</label>
                                <select
                                    value={targetRole}
                                    onChange={(e) => setTargetRole(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                >
                                    <option value="PATIENT">Patients</option>
                                    <option value="STAFF">Staff</option>
                                    <option value="ALL">All Users</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email Subject</label>
                            <input
                                type="text"
                                required
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Content (HTML)</label>
                            <textarea
                                required
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                rows={5}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 font-mono text-sm"
                                placeholder="<h1>Hello!</h1><p>This is your update.</p>"
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                            >
                                Create Draft
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <ul className="divide-y divide-gray-200">
                    {campaigns.map((campaign) => (
                        <li key={campaign.id} className="p-6 hover:bg-gray-50">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-lg font-medium text-gray-900">{campaign.name}</h4>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${campaign.status === 'SENT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {campaign.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">Subject: {campaign.subject}</p>
                                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <Users className="w-3 h-3" /> Target: {campaign.targetRole}
                                        </span>
                                        {campaign.sentAt && (
                                            <span className="flex items-center gap-1">
                                                <Mail className="w-3 h-3" /> Sent: {new Date(campaign.sentAt).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    {campaign.status === 'DRAFT' && (
                                        <button
                                            onClick={() => handleSend(campaign.id)}
                                            className="flex items-center gap-2 bg-green-600 text-white px-3 py-1.5 rounded text-sm hover:bg-green-700"
                                        >
                                            <Send className="w-3 h-3" />
                                            Send Now
                                        </button>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                    {campaigns.length === 0 && !loading && (
                        <li className="p-6 text-center text-gray-500">No campaigns found.</li>
                    )}
                </ul>
            </div>
        </div>
    );
}
