'use client';

import { useState, useEffect } from 'react';
import { Copy, Gift, Users } from 'lucide-react';

export function ReferralDashboard() {
    const [referralCode, setReferralCode] = useState('');
    const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, rewards: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReferralData();
    }, []);

    const fetchReferralData = async () => {
        try {
            const res = await fetch('/api/marketing/referrals');
            if (res.ok) {
                const data = await res.json();
                setReferralCode(data.code);
                setStats(data.stats);
            }
        } catch (error) {
            console.error('Error fetching referrals:', error);
        } finally {
            setLoading(false);
        }
    };

    const copyLink = () => {
        const link = `${window.location.origin}/signup?ref=${referralCode}`;
        navigator.clipboard.writeText(link);
        alert('Referral link copied!');
    };

    if (loading) return <div className="p-4">Loading referral data...</div>;

    return (
        <div className="bg-white rounded-lg shadow border border-purple-100 overflow-hidden">
            <div className="bg-purple-600 p-6 text-white">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Gift className="w-6 h-6" />
                    Refer & Earn
                </h3>
                <p className="text-purple-100 mt-1">Invite friends and earn rewards for every successful treatment.</p>
            </div>

            <div className="p-6">
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Unique Referral Link</label>
                    <div className="flex gap-2">
                        <input
                            readOnly
                            value={`${typeof window !== 'undefined' ? window.location.origin : ''}/signup?ref=${referralCode}`}
                            className="block w-full rounded-md border-gray-300 bg-gray-50 text-gray-500 shadow-sm focus:border-purple-500 focus:ring-purple-500"
                        />
                        <button
                            onClick={copyLink}
                            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 flex items-center gap-2"
                        >
                            <Copy className="w-4 h-4" />
                            Copy
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-4 bg-purple-50 rounded-lg">
                        <Users className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                        <p className="text-xs text-gray-500">Total Referrals</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                        <Gift className="w-6 h-6 text-green-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
                        <p className="text-xs text-gray-500">Successful</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg">
                        <span className="text-xl font-bold text-yellow-600 block mb-2">$</span>
                        <p className="text-2xl font-bold text-gray-900">${stats.rewards}</p>
                        <p className="text-xs text-gray-500">Earned Rewards</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
