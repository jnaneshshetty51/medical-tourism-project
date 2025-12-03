'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { FileText, Search, Filter, Download, Eye, Calendar, User, FolderOpen, X, Trash2, Edit2, CheckSquare, Square, Tag, FileCheck, Sparkles, ChevronRight, Building2, Clock } from 'lucide-react';

interface Document {
    id: string;
    name: string;
    url: string;
    category: string | null;
    notes: string | null;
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
    uploadedBy: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const hospitalNavLinks = [
    { href: '/hospital/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/hospital/cases', label: 'Cases', icon: '📋' },
    { href: '/hospital/quotes', label: 'Quotes', icon: '💰' },
    { href: '/hospital/documents', label: 'Documents', icon: '📁' },
    { href: '/hospital/messages', label: 'Messages', icon: '💬' },
    { href: '/hospital/analytics', label: 'Analytics', icon: '📈' },
];

export default function HospitalDocumentsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        category: '',
        caseId: '',
        dateFrom: '',
        dateTo: '',
    });
    const [showFilters, setShowFilters] = useState(false);
    const [cases, setCases] = useState<any[]>([]);
    const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
    const [editingCategory, setEditingCategory] = useState<string | null>(null);
    const [newCategory, setNewCategory] = useState<string>('');
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [bulkCategory, setBulkCategory] = useState<string>('');
    const [deleting, setDeleting] = useState<string | null>(null);
    const [categories] = useState([
        'GENERAL',
        'LAB_REPORT',
        'PRESCRIPTION',
        'ID_PROOF',
        'MEDICAL_REPORT',
        'INSURANCE',
        'OTHER',
    ]);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchDocuments();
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

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            if (filters.category) params.append('category', filters.category);
            if (filters.caseId) params.append('caseId', filters.caseId);
            if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
            if (filters.dateTo) params.append('dateTo', filters.dateTo);

            const res = await fetch(`/api/hospital/documents?${params}`);
            if (res.ok) {
                const data = await res.json();
                setDocuments(data.documents || []);
            }
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setFilters({
            category: '',
            caseId: '',
            dateFrom: '',
            dateTo: '',
        });
        setSearchTerm('');
    };

    const getCategoryBadgeColor = (category: string | null) => {
        const colors: Record<string, string> = {
            LAB_REPORT: 'bg-blue-100 text-blue-800',
            PRESCRIPTION: 'bg-green-100 text-green-800',
            ID_PROOF: 'bg-purple-100 text-purple-800',
            MEDICAL_REPORT: 'bg-red-100 text-red-800',
            INSURANCE: 'bg-yellow-100 text-yellow-800',
            GENERAL: 'bg-gray-100 text-gray-800',
            OTHER: 'bg-gray-100 text-gray-800',
        };
        return colors[category || 'GENERAL'] || colors.GENERAL;
    };

    const toggleDocumentSelection = (documentId: string) => {
        const newSelected = new Set(selectedDocuments);
        if (newSelected.has(documentId)) {
            newSelected.delete(documentId);
        } else {
            newSelected.add(documentId);
        }
        setSelectedDocuments(newSelected);
        setShowBulkActions(newSelected.size > 0);
    };

    const toggleSelectAll = () => {
        if (selectedDocuments.size === documents.length) {
            setSelectedDocuments(new Set());
            setShowBulkActions(false);
        } else {
            setSelectedDocuments(new Set(documents.map(d => d.id)));
            setShowBulkActions(true);
        }
    };

    const handleDeleteDocument = async (documentId: string) => {
        if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
            return;
        }

        setDeleting(documentId);
        try {
            const res = await fetch(`/api/hospital/documents/${documentId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await fetchDocuments();
                setSelectedDocuments(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(documentId);
                    return newSet;
                });
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete document');
            }
        } catch (error) {
            console.error('Error deleting document:', error);
            alert('Failed to delete document');
        } finally {
            setDeleting(null);
        }
    };

    const handleUpdateCategory = async (documentId: string, category: string) => {
        try {
            const res = await fetch(`/api/hospital/documents/${documentId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ category }),
            });

            if (res.ok) {
                await fetchDocuments();
                setEditingCategory(null);
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to update category');
            }
        } catch (error) {
            console.error('Error updating category:', error);
            alert('Failed to update category');
        }
    };

    const handleBulkDelete = async () => {
        if (selectedDocuments.size === 0) return;
        if (!confirm(`Are you sure you want to delete ${selectedDocuments.size} document(s)? This action cannot be undone.`)) {
            return;
        }

        try {
            const res = await fetch('/api/hospital/documents/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'delete',
                    documentIds: Array.from(selectedDocuments),
                }),
            });

            if (res.ok) {
                await fetchDocuments();
                setSelectedDocuments(new Set());
                setShowBulkActions(false);
                alert('Documents deleted successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete documents');
            }
        } catch (error) {
            console.error('Error deleting documents:', error);
            alert('Failed to delete documents');
        }
    };

    const handleBulkUpdateCategory = async () => {
        if (selectedDocuments.size === 0 || !bulkCategory) return;

        try {
            const res = await fetch('/api/hospital/documents/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'updateCategory',
                    documentIds: Array.from(selectedDocuments),
                    category: bulkCategory,
                }),
            });

            if (res.ok) {
                await fetchDocuments();
                setSelectedDocuments(new Set());
                setShowBulkActions(false);
                setBulkCategory('');
                alert('Category updated successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to update category');
            }
        } catch (error) {
            console.error('Error updating category:', error);
            alert('Failed to update category');
        }
    };

    if (loading && documents.length === 0) {
        return (
            <DashboardLayout navLinks={hospitalNavLinks}>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    const totalDocuments = documents.length;
    const documentsByCategory = documents.reduce((acc, doc) => {
        const cat = doc.category || 'GENERAL';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
                <div className="p-6 max-w-7xl mx-auto">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-br from-primary to-primary-light rounded-xl shadow-lg">
                                    <FolderOpen className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Documents Management</h1>
                                    <p className="text-gray-600 mt-1">View and manage all documents across assigned cases</p>
                                </div>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Total Documents</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{totalDocuments}</p>
                                    </div>
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Medical Reports</p>
                                        <p className="text-2xl font-bold text-red-600 mt-1">{documentsByCategory['MEDICAL_REPORT'] || 0}</p>
                                    </div>
                                    <div className="p-3 bg-red-50 rounded-lg">
                                        <FileCheck className="w-5 h-5 text-red-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Lab Reports</p>
                                        <p className="text-2xl font-bold text-blue-600 mt-1">{documentsByCategory['LAB_REPORT'] || 0}</p>
                                    </div>
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <FileCheck className="w-5 h-5 text-blue-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Prescriptions</p>
                                        <p className="text-2xl font-bold text-green-600 mt-1">{documentsByCategory['PRESCRIPTION'] || 0}</p>
                                    </div>
                                    <div className="p-3 bg-green-50 rounded-lg">
                                        <FileCheck className="w-5 h-5 text-green-600" />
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
                                        placeholder="Search documents by name, patient, or case..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                            />
                        </div>

                        {/* Filter Toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                                    className={`group flex items-center gap-2 px-5 py-3 border rounded-xl font-medium transition-all ${
                                        showFilters || (filters.category || filters.caseId || filters.dateFrom || filters.dateTo)
                                            ? 'bg-gradient-to-r from-primary to-primary-light text-white border-primary shadow-md'
                                            : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                                    }`}
                        >
                            <Filter className="h-5 w-5" />
                            Filters
                            {(filters.category || filters.caseId || filters.dateFrom || filters.dateTo) && (
                                        <span className="bg-white/20 text-white text-xs rounded-full px-2 py-0.5 font-semibold">
                                    {[filters.category, filters.caseId, filters.dateFrom, filters.dateTo].filter(Boolean).length}
                                </span>
                            )}
                                    {showFilters && <Sparkles className="w-3 h-3 animate-pulse" />}
                        </button>

                        {/* Clear Filters */}
                        {(filters.category || filters.caseId || filters.dateFrom || filters.dateTo || searchTerm) && (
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
                                    Category
                                </label>
                                <select
                                    value={filters.category}
                                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                                    ))}
                                </select>
                            </div>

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
                        </div>
                    )}
                        </div>
                </div>

                {/* Bulk Actions Bar */}
                {showBulkActions && selectedDocuments.size > 0 && (
                        <div className="bg-gradient-to-r from-blue-50 to-primary-light/10 border-2 border-primary/20 rounded-xl p-5 mb-6 shadow-md animate-slideDown">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex items-center gap-4">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <CheckSquare className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <span className="text-sm font-semibold text-gray-900 block">
                                    {selectedDocuments.size} document{selectedDocuments.size !== 1 ? 's' : ''} selected
                                </span>
                                <button
                                    onClick={() => {
                                        setSelectedDocuments(new Set());
                                        setShowBulkActions(false);
                                    }}
                                            className="text-xs text-primary hover:text-primary-dark font-medium mt-1"
                                >
                                            Clear selection →
                                </button>
                            </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <select
                                        value={bulkCategory}
                                        onChange={(e) => setBulkCategory(e.target.value)}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                    >
                                        <option value="">Select category...</option>
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={handleBulkUpdateCategory}
                                        disabled={!bulkCategory}
                                            className="px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-2 font-medium transition-all hover:scale-105"
                                    >
                                        <Tag className="w-4 h-4" />
                                        Update Category
                                    </button>
                                </div>
                                <button
                                    onClick={handleBulkDelete}
                                        className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:shadow-lg text-sm flex items-center gap-2 font-medium transition-all hover:scale-105"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete Selected
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Documents List */}
                {documents.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center">
                            <div className="max-w-md mx-auto">
                                <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                                    <FolderOpen className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No documents found</h3>
                                <p className="text-gray-500 mb-6">
                            {searchTerm || filters.category || filters.caseId
                                        ? 'Try adjusting your search or filters to find documents.'
                                        : 'Documents will appear here once uploaded to assigned cases.'}
                                </p>
                                {(searchTerm || filters.category || filters.caseId) && (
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
                            <div className="p-5 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={toggleSelectAll}
                                        className={`p-2 rounded-lg transition-all ${
                                            selectedDocuments.size === documents.length
                                                ? 'bg-primary text-white'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                    title={selectedDocuments.size === documents.length ? 'Deselect all' : 'Select all'}
                                >
                                    {selectedDocuments.size === documents.length ? (
                                        <CheckSquare className="w-5 h-5" />
                                    ) : (
                                        <Square className="w-5 h-5" />
                                    )}
                                </button>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">
                                            Showing <span className="text-primary">{documents.length}</span> document{documents.length !== 1 ? 's' : ''}
                                        </p>
                                    {selectedDocuments.size > 0 && (
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {selectedDocuments.size} selected
                                            </p>
                                        )}
                                    </div>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-200">
                                {documents.map((doc, index) => (
                                    <div 
                                        key={doc.id} 
                                        className={`p-6 hover:bg-gray-50 transition-all ${
                                            selectedDocuments.has(doc.id) 
                                                ? 'bg-gradient-to-r from-blue-50 to-primary-light/5 border-l-4 border-primary' 
                                                : ''
                                        }`}
                                        style={{ animationDelay: `${index * 50}ms` }}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <button
                                                onClick={() => toggleDocumentSelection(doc.id)}
                                                    className={`mt-1 p-1.5 rounded-lg transition-all ${
                                                        selectedDocuments.has(doc.id)
                                                            ? 'bg-primary text-white'
                                                            : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                                                    }`}
                                            >
                                                {selectedDocuments.has(doc.id) ? (
                                                        <CheckSquare className="w-5 h-5" />
                                                ) : (
                                                    <Square className="w-5 h-5" />
                                                )}
                                            </button>
                                                <div className={`p-3 rounded-xl ${
                                                    doc.category === 'MEDICAL_REPORT' ? 'bg-red-100' :
                                                    doc.category === 'LAB_REPORT' ? 'bg-blue-100' :
                                                    doc.category === 'PRESCRIPTION' ? 'bg-green-100' :
                                                    doc.category === 'ID_PROOF' ? 'bg-purple-100' :
                                                    doc.category === 'INSURANCE' ? 'bg-yellow-100' :
                                                    'bg-gray-100'
                                                }`}>
                                                    <FileText className={`h-6 w-6 ${
                                                        doc.category === 'MEDICAL_REPORT' ? 'text-red-600' :
                                                        doc.category === 'LAB_REPORT' ? 'text-blue-600' :
                                                        doc.category === 'PRESCRIPTION' ? 'text-green-600' :
                                                        doc.category === 'ID_PROOF' ? 'text-purple-600' :
                                                        doc.category === 'INSURANCE' ? 'text-yellow-600' :
                                                        'text-gray-600'
                                                    }`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                    <div className="flex items-start gap-3 mb-3 flex-wrap">
                                                        <h3 className="text-lg font-bold text-gray-900 truncate flex-1 min-w-[200px]">
                                                        {doc.name}
                                                    </h3>
                                                    {editingCategory === doc.id ? (
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                            <select
                                                                value={newCategory}
                                                                onChange={(e) => setNewCategory(e.target.value)}
                                                                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-primary focus:border-primary"
                                                                onBlur={() => {
                                                                    if (newCategory && newCategory !== doc.category) {
                                                                        handleUpdateCategory(doc.id, newCategory);
                                                                    } else {
                                                                        setEditingCategory(null);
                                                                    }
                                                                }}
                                                                autoFocus
                                                            >
                                                                {categories.map(cat => (
                                                                    <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                                                                ))}
                                                            </select>
                                                            <button
                                                                onClick={() => {
                                                                    if (newCategory && newCategory !== doc.category) {
                                                                        handleUpdateCategory(doc.id, newCategory);
                                                                    } else {
                                                                        setEditingCategory(null);
                                                                    }
                                                                }}
                                                                    className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                            >
                                                                    <Edit2 className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setEditingCategory(null);
                                                                    setNewCategory('');
                                                                }}
                                                                    className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                                                            >
                                                                    <X className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            {doc.category && (
                                                                <span
                                                                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryBadgeColor(doc.category)}`}
                                                                >
                                                                    {doc.category.replace('_', ' ')}
                                                                </span>
                                                            )}
                                                            <button
                                                                onClick={() => {
                                                                    setEditingCategory(doc.id);
                                                                    setNewCategory(doc.category || 'GENERAL');
                                                                }}
                                                                    className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                                                                title="Edit category"
                                                            >
                                                                    <Tag className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                                {doc.notes && (
                                                        <p className="text-sm text-gray-600 mb-3 bg-gray-50 p-3 rounded-lg border border-gray-200">{doc.notes}</p>
                                                    )}
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                            <User className="h-4 w-4 text-gray-400" />
                                                            <span className="text-xs text-gray-500 font-medium">Patient:</span>
                                                            <span className="text-sm font-semibold text-gray-900 truncate">
                                                        {doc.case.patient.user.name || doc.case.patient.user.email}
                                                    </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                            <Building2 className="h-4 w-4 text-gray-400" />
                                                            <span className="text-xs text-gray-500 font-medium">Case:</span>
                                                            <span className="text-sm font-semibold text-gray-900 truncate">
                                                        {doc.case.treatmentType || 'Case'} - {doc.case.id.slice(0, 8)}
                                                    </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                            <Clock className="h-4 w-4 text-gray-400" />
                                                            <span className="text-xs text-gray-500 font-medium">Uploaded:</span>
                                                            <span className="text-sm font-semibold text-gray-900">
                                                                {new Date(doc.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                    </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                            <a
                                                href={doc.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                    className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all hover:scale-110"
                                                title="View document"
                                            >
                                                <Eye className="h-5 w-5" />
                                            </a>
                                            <a
                                                href={doc.url}
                                                download={doc.name}
                                                    className="p-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-all hover:scale-110"
                                                title="Download document"
                                            >
                                                <Download className="h-5 w-5" />
                                            </a>
                                            <button
                                                onClick={() => handleDeleteDocument(doc.id)}
                                                disabled={deleting === doc.id}
                                                    className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50 transition-all hover:scale-110"
                                                title="Delete document"
                                            >
                                                {deleting === doc.id ? (
                                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                                                ) : (
                                                    <Trash2 className="h-5 w-5" />
                                                )}
                                            </button>
                                            <button
                                                onClick={() => router.push(`/hospital/cases/${doc.caseId}`)}
                                                    className="px-3 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg font-medium transition-all hover:scale-105 flex items-center gap-1.5"
                                            >
                                                View Case
                                                    <ChevronRight className="w-3.5 h-3.5" />
                                            </button>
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

