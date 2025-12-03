'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { MessageSquare, Search, Filter, Clock, User, FileText, X, CheckCircle, Paperclip, Sparkles, ChevronRight, Building2, Mail, MailOpen, Bell, Calendar } from 'lucide-react';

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

    const totalConversations = conversations.length;
    const unreadConversations = conversations.filter(c => c.unreadCount > 0).length;
    const totalUnreadMessages = conversations.reduce((sum, c) => sum + c.unreadCount, 0);
    const totalMessages = conversations.reduce((sum, c) => sum + c.messageCount, 0);

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
                <div className="p-6 max-w-7xl mx-auto">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-br from-primary to-primary-light rounded-xl shadow-lg">
                                    <MessageSquare className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Messages</h1>
                                    <p className="text-gray-600 mt-1">View and manage all conversations across assigned cases</p>
                                </div>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Total Conversations</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{totalConversations}</p>
                                    </div>
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <MessageSquare className="w-5 h-5 text-blue-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Unread Conversations</p>
                                        <p className="text-2xl font-bold text-yellow-600 mt-1">{unreadConversations}</p>
                                    </div>
                                    <div className="p-3 bg-yellow-50 rounded-lg">
                                        <Bell className="w-5 h-5 text-yellow-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Unread Messages</p>
                                        <p className="text-2xl font-bold text-red-600 mt-1">{totalUnreadMessages}</p>
                                    </div>
                                    <div className="p-3 bg-red-50 rounded-lg">
                                        <Mail className="w-5 h-5 text-red-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Total Messages</p>
                                        <p className="text-2xl font-bold text-green-600 mt-1">{totalMessages}</p>
                                    </div>
                                    <div className="p-3 bg-green-50 rounded-lg">
                                        <MailOpen className="w-5 h-5 text-green-600" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Search and Filters */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
                            <div className="flex flex-col md:flex-row gap-4">
                                {/* Search */}
                                <div className="flex-1 relative">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search conversations, patients, or messages..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                    />
                                </div>

                                {/* Filter Toggle */}
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className={`group flex items-center gap-2 px-5 py-3 border rounded-xl font-medium transition-all ${
                                        showFilters || (filters.caseId || filters.dateFrom || filters.dateTo || filters.unreadOnly)
                                            ? 'bg-gradient-to-r from-primary to-primary-light text-white border-primary shadow-md'
                                            : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                                    }`}
                                >
                                    <Filter className="h-5 w-5" />
                                    Filters
                                    {(filters.caseId || filters.dateFrom || filters.dateTo || filters.unreadOnly) && (
                                        <span className="bg-white/20 text-white text-xs rounded-full px-2 py-0.5 font-semibold">
                                            {[filters.caseId, filters.dateFrom, filters.dateTo, filters.unreadOnly].filter(Boolean).length}
                                        </span>
                                    )}
                                    {showFilters && <Sparkles className="w-3 h-3 animate-pulse" />}
                                </button>

                                {/* Clear Filters */}
                                {(filters.caseId || filters.dateFrom || filters.dateTo || filters.unreadOnly || searchTerm) && (
                                    <button
                                        onClick={clearFilters}
                                        className="flex items-center gap-2 px-5 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium transition-all"
                                    >
                                        <X className="h-5 w-5" />
                                        Clear
                                    </button>
                                )}
                            </div>

                            {/* Advanced Filters */}
                            {showFilters && (
                                <div className="mt-5 pt-5 border-t border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4 animate-slideDown">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Case
                                        </label>
                                        <select
                                            value={filters.caseId}
                                            onChange={(e) => setFilters({ ...filters, caseId: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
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
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            From Date
                                        </label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                type="date"
                                                value={filters.dateFrom}
                                                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            To Date
                                        </label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                            <input
                                                type="date"
                                                value={filters.dateTo}
                                                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-end">
                                        <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors w-full">
                                            <input
                                                type="checkbox"
                                                checked={filters.unreadOnly}
                                                onChange={(e) => setFilters({ ...filters, unreadOnly: e.target.checked })}
                                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                            />
                                            <span className="text-sm font-semibold text-gray-700">
                                                Unread only
                                            </span>
                                        </label>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Conversations List */}
                    {conversations.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center">
                            <div className="max-w-md mx-auto">
                                <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                                    <MessageSquare className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No conversations found</h3>
                                <p className="text-gray-500 mb-6">
                                    {searchTerm || filters.caseId || filters.unreadOnly
                                        ? 'Try adjusting your search or filters to find conversations.'
                                        : 'Messages will appear here once conversations start with patients.'}
                                </p>
                                {(searchTerm || filters.caseId || filters.unreadOnly) && (
                                    <button
                                        onClick={clearFilters}
                                        className="px-4 py-2 text-primary hover:text-primary-dark font-medium"
                                    >
                                        Clear filters →
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-5 border-b border-gray-200 bg-gray-50">
                                <p className="text-sm font-semibold text-gray-900">
                                    Showing <span className="text-primary">{conversations.length}</span> conversation{conversations.length !== 1 ? 's' : ''}
                                    {totalUnreadMessages > 0 && (
                                        <span className="ml-2 text-yellow-600">
                                            ({totalUnreadMessages} unread)
                                        </span>
                                    )}
                                </p>
                            </div>
                            <div className="divide-y divide-gray-200">
                                {conversations.map((conversation, index) => (
                                    <div
                                        key={conversation.caseId}
                                        onClick={() => router.push(`/hospital/cases/${conversation.caseId}?tab=messages`)}
                                        className={`group p-6 hover:bg-gray-50 transition-all cursor-pointer ${
                                            conversation.unreadCount > 0 
                                                ? 'bg-gradient-to-r from-blue-50/50 to-white border-l-4 border-primary' 
                                                : ''
                                        }`}
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-4 flex-1 min-w-0">
                                                <div className={`p-3 rounded-xl shadow-sm ${
                                                    conversation.unreadCount > 0 
                                                        ? 'bg-gradient-to-br from-blue-100 to-blue-50' 
                                                        : 'bg-gray-100'
                                                }`}>
                                                    <MessageSquare className={`h-6 w-6 ${
                                                        conversation.unreadCount > 0 ? 'text-blue-600' : 'text-gray-600'
                                                    }`} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                                                        <h3 className="text-lg font-bold text-gray-900 truncate flex-1 min-w-[200px]">
                                                            {conversation.case.treatmentType || 'Case'} - {conversation.case.patient.user.name || conversation.case.patient.user.email}
                                                        </h3>
                                                        {conversation.unreadCount > 0 && (
                                                            <span className="flex-shrink-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xs font-bold rounded-full px-3 py-1 shadow-sm">
                                                                {conversation.unreadCount} new
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                        <div className="flex items-start gap-2">
                                                            <span className={`text-sm font-semibold ${
                                                                conversation.lastMessage.sender.role === 'PATIENT' 
                                                                    ? 'text-primary' 
                                                                    : 'text-gray-700'
                                                            }`}>
                                                                {getSenderDisplayName(conversation.lastMessage.sender)}:
                                                            </span>
                                                            <p className={`text-sm flex-1 truncate ${
                                                                conversation.unreadCount > 0 ? 'text-gray-900 font-medium' : 'text-gray-600'
                                                            }`}>
                                                                {conversation.lastMessage.content || '(File attachment)'}
                                                            </p>
                                                            {conversation.lastMessage.attachments && (
                                                                <Paperclip className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                            <User className="h-4 w-4 text-gray-400" />
                                                            <span className="text-xs text-gray-500 font-medium">Participants:</span>
                                                            <span className="text-xs font-semibold text-gray-900">{conversation.participants.length}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                            <MessageSquare className="h-4 w-4 text-gray-400" />
                                                            <span className="text-xs text-gray-500 font-medium">Messages:</span>
                                                            <span className="text-xs font-semibold text-gray-900">{conversation.messageCount}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                            <Clock className="h-4 w-4 text-gray-400" />
                                                            <span className="text-xs text-gray-500 font-medium">Last:</span>
                                                            <span className="text-xs font-semibold text-gray-900">{formatTimeAgo(conversation.lastMessage.createdAt)}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                            <Building2 className="h-4 w-4 text-gray-400" />
                                                            <span className="text-xs text-gray-500 font-medium">Case:</span>
                                                            <span className="text-xs font-semibold text-gray-900">{conversation.caseId.slice(0, 8)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-center gap-2 flex-shrink-0">
                                                {conversation.lastMessage.isRead ? (
                                                    <CheckCircle className="h-5 w-5 text-gray-400" />
                                                ) : (
                                                    <div className="h-5 w-5 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 shadow-md"></div>
                                                )}
                                                <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

