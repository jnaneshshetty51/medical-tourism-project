'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { MessageSquare, Search, Filter, Clock, User, FileText, X, CheckCircle, Paperclip } from 'lucide-react';

interface Conversation {
    caseId: string;
    case: {
        id: string;
        treatmentType: string | null;
        patient: {
            user: {
                id: string;
                name: string | null;
                email: string | null;
            };
        };
    };
    lastMessage: {
        id: string;
        content: string;
        sender: {
            id: string;
            name: string | null;
            email: string | null;
            role: string;
        };
        createdAt: Date;
        isRead: boolean;
        attachments?: string | null;
    };
    messageCount: number;
    unreadCount: number;
    participants: string[];
}

const hospitalNavLinks = [
    { href: '/hospital/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/hospital/cases', label: 'Cases', icon: '📋' },
    { href: '/hospital/quotes', label: 'Quotes', icon: '💰' },
    { href: '/hospital/documents', label: 'Documents', icon: '📁' },
    { href: '/hospital/messages', label: 'Messages', icon: '💬' },
    { href: '/hospital/analytics', label: 'Analytics', icon: '📈' },
];

export default function HospitalMessagesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        caseId: '',
        dateFrom: '',
        dateTo: '',
        unreadOnly: false,
    });
    const [showFilters, setShowFilters] = useState(false);
    const [cases, setCases] = useState<any[]>([]);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchMessages();
            fetchCases();
        }
    }, [status, session, router, searchTerm, filters]);

    const fetchCases = async () => {
        try {
            const res = await fetch('/api/hospital/cases');
            if (res.ok) {
                const data = await res.json();
                setCases(data.cases || []);
            }
        } catch (error) {
            console.error('Error fetching cases:', error);
        }
    };

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            if (filters.caseId) params.append('caseId', filters.caseId);
            if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
            if (filters.dateTo) params.append('dateTo', filters.dateTo);

            const res = await fetch(`/api/hospital/messages/all?${params}`);
            if (res.ok) {
                const data = await res.json();
                let conversationsData = data.conversations || [];
                
                // Filter unread if needed
                if (filters.unreadOnly) {
                    conversationsData = conversationsData.filter((c: Conversation) => c.unreadCount > 0);
                }
                
                setConversations(conversationsData);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setFilters({
            caseId: '',
            dateFrom: '',
            dateTo: '',
            unreadOnly: false,
        });
        setSearchTerm('');
    };

    const formatTimeAgo = (date: Date) => {
        const now = new Date();
        const messageDate = new Date(date);
        const diffMs = now.getTime() - messageDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return messageDate.toLocaleDateString();
    };

    const getSenderDisplayName = (sender: any) => {
        if (sender.role === 'PATIENT') {
            return sender.name || sender.email || 'Patient';
        }
        if (sender.role === 'HOSPITAL') {
            return 'You';
        }
        return sender.name || sender.email || 'Admin';
    };

    if (loading && conversations.length === 0) {
        return (
            <DashboardLayout navLinks={hospitalNavLinks}>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="p-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Messages</h1>
                    <p className="text-gray-500">View and manage all conversations across assigned cases</p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search messages..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Filter Toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            <Filter className="h-5 w-5" />
                            Filters
                            {(filters.caseId || filters.dateFrom || filters.dateTo || filters.unreadOnly) && (
                                <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                                    {[filters.caseId, filters.dateFrom, filters.dateTo, filters.unreadOnly].filter(Boolean).length}
                                </span>
                            )}
                        </button>

                        {/* Clear Filters */}
                        {(filters.caseId || filters.dateFrom || filters.dateTo || filters.unreadOnly || searchTerm) && (
                            <button
                                onClick={clearFilters}
                                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900"
                            >
                                <X className="h-5 w-5" />
                                Clear
                            </button>
                        )}
                    </div>

                    {/* Advanced Filters */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Case
                                </label>
                                <select
                                    value={filters.caseId}
                                    onChange={(e) => setFilters({ ...filters, caseId: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">All Cases</option>
                                    {cases.map(c => {
                                        const caseId = c.caseId || c.id;
                                        const treatmentType = c.treatmentType || 'Case';
                                        const patientDisplay = c.patientName || c.patientEmail || 'Unknown';
                                        return (
                                            <option key={caseId} value={caseId}>
                                                {treatmentType} - {patientDisplay}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    From Date
                                </label>
                                <input
                                    type="date"
                                    value={filters.dateFrom}
                                    onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    To Date
                                </label>
                                <input
                                    type="date"
                                    value={filters.dateTo}
                                    onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div className="flex items-end">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={filters.unreadOnly}
                                        onChange={(e) => setFilters({ ...filters, unreadOnly: e.target.checked })}
                                        className="rounded"
                                    />
                                    <span className="text-sm font-medium text-gray-700">
                                        Unread only
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>

                {/* Conversations List */}
                {conversations.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-gray-500 text-lg mb-2">No conversations found</p>
                        <p className="text-gray-400 text-sm">
                            {searchTerm || filters.caseId || filters.unreadOnly
                                ? 'Try adjusting your filters'
                                : 'Messages will appear here once conversations start'}
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="p-4 border-b border-gray-200">
                            <p className="text-sm text-gray-600">
                                Showing <strong>{conversations.length}</strong> conversation{conversations.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {conversations.map((conversation) => (
                                <div
                                    key={conversation.caseId}
                                    onClick={() => router.push(`/hospital/cases/${conversation.caseId}?tab=messages`)}
                                    className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <div className={`p-3 rounded-lg ${conversation.unreadCount > 0 ? 'bg-blue-100' : 'bg-gray-100'}`}>
                                                <MessageSquare className={`h-6 w-6 ${conversation.unreadCount > 0 ? 'text-blue-600' : 'text-gray-600'}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                                                        {conversation.case.treatmentType || 'Case'} - {conversation.case.patient.user.name || conversation.case.patient.user.email}
                                                    </h3>
                                                    {conversation.unreadCount > 0 && (
                                                        <span className="flex-shrink-0 bg-blue-600 text-white text-xs font-medium rounded-full px-2 py-1">
                                                            {conversation.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-sm font-medium text-gray-700">
                                                        {getSenderDisplayName(conversation.lastMessage.sender)}:
                                                    </span>
                                                    <p className="text-sm text-gray-600 truncate flex-1">
                                                        {conversation.lastMessage.content || '(File attachment)'}
                                                    </p>
                                                    {conversation.lastMessage.attachments && (
                                                        <Paperclip className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <User className="h-3 w-3" />
                                                        {conversation.participants.length} participant{conversation.participants.length !== 1 ? 's' : ''}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <MessageSquare className="h-3 w-3" />
                                                        {conversation.messageCount} message{conversation.messageCount !== 1 ? 's' : ''}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        {formatTimeAgo(conversation.lastMessage.createdAt)}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        Case {conversation.caseId.slice(0, 8)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="ml-4 flex-shrink-0">
                                            {conversation.lastMessage.isRead ? (
                                                <CheckCircle className="h-5 w-5 text-gray-400" />
                                            ) : (
                                                <div className="h-5 w-5 rounded-full bg-blue-600"></div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

