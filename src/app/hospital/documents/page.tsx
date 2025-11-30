'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { FileText, Search, Filter, Download, Eye, Calendar, User, FolderOpen, X, Trash2, Edit2, CheckSquare, Square, Tag, MoreVertical } from 'lucide-react';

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

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="p-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Documents</h1>
                    <p className="text-gray-500">View and manage all documents across assigned cases</p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search documents..."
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
                            {(filters.category || filters.caseId || filters.dateFrom || filters.dateTo) && (
                                <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                                    {[filters.category, filters.caseId, filters.dateFrom, filters.dateTo].filter(Boolean).length}
                                </span>
                            )}
                        </button>

                        {/* Clear Filters */}
                        {(filters.category || filters.caseId || filters.dateFrom || filters.dateTo || searchTerm) && (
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
                                    Category
                                </label>
                                <select
                                    value={filters.category}
                                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                                    ))}
                                </select>
                            </div>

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
                        </div>
                    )}
                </div>

                {/* Bulk Actions Bar */}
                {showBulkActions && selectedDocuments.size > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-medium text-blue-900">
                                    {selectedDocuments.size} document{selectedDocuments.size !== 1 ? 's' : ''} selected
                                </span>
                                <button
                                    onClick={() => {
                                        setSelectedDocuments(new Set());
                                        setShowBulkActions(false);
                                    }}
                                    className="text-sm text-blue-600 hover:text-blue-700"
                                >
                                    Clear selection
                                </button>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <select
                                        value={bulkCategory}
                                        onChange={(e) => setBulkCategory(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="">Select category...</option>
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={handleBulkUpdateCategory}
                                        disabled={!bulkCategory}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-2"
                                    >
                                        <Tag className="w-4 h-4" />
                                        Update Category
                                    </button>
                                </div>
                                <button
                                    onClick={handleBulkDelete}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm flex items-center gap-2"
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
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <FolderOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-gray-500 text-lg mb-2">No documents found</p>
                        <p className="text-gray-400 text-sm">
                            {searchTerm || filters.category || filters.caseId
                                ? 'Try adjusting your filters'
                                : 'Documents will appear here once uploaded'}
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={toggleSelectAll}
                                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                    title={selectedDocuments.size === documents.length ? 'Deselect all' : 'Select all'}
                                >
                                    {selectedDocuments.size === documents.length ? (
                                        <CheckSquare className="w-5 h-5" />
                                    ) : (
                                        <Square className="w-5 h-5" />
                                    )}
                                </button>
                                <p className="text-sm text-gray-600">
                                    Showing <strong>{documents.length}</strong> document{documents.length !== 1 ? 's' : ''}
                                    {selectedDocuments.size > 0 && (
                                        <span className="ml-2 text-blue-600">
                                            ({selectedDocuments.size} selected)
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {documents.map((doc) => (
                                <div key={doc.id} className={`p-6 hover:bg-gray-50 transition-colors ${selectedDocuments.has(doc.id) ? 'bg-blue-50' : ''}`}>
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4 flex-1">
                                            <button
                                                onClick={() => toggleDocumentSelection(doc.id)}
                                                className="mt-1 p-1 text-gray-600 hover:bg-gray-100 rounded"
                                            >
                                                {selectedDocuments.has(doc.id) ? (
                                                    <CheckSquare className="w-5 h-5 text-blue-600" />
                                                ) : (
                                                    <Square className="w-5 h-5" />
                                                )}
                                            </button>
                                            <div className="p-3 bg-blue-100 rounded-lg">
                                                <FileText className="h-6 w-6 text-blue-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                                                        {doc.name}
                                                    </h3>
                                                    {editingCategory === doc.id ? (
                                                        <div className="flex items-center gap-2">
                                                            <select
                                                                value={newCategory}
                                                                onChange={(e) => setNewCategory(e.target.value)}
                                                                className="px-2 py-1 border border-gray-300 rounded text-xs focus:ring-blue-500 focus:border-blue-500"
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
                                                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                                                            >
                                                                <Edit2 className="w-3 h-3" />
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setEditingCategory(null);
                                                                    setNewCategory('');
                                                                }}
                                                                className="p-1 text-gray-400 hover:bg-gray-100 rounded"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            {doc.category && (
                                                                <span
                                                                    className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryBadgeColor(doc.category)}`}
                                                                >
                                                                    {doc.category.replace('_', ' ')}
                                                                </span>
                                                            )}
                                                            <button
                                                                onClick={() => {
                                                                    setEditingCategory(doc.id);
                                                                    setNewCategory(doc.category || 'GENERAL');
                                                                }}
                                                                className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                                                                title="Edit category"
                                                            >
                                                                <Tag className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                                {doc.notes && (
                                                    <p className="text-sm text-gray-600 mb-2">{doc.notes}</p>
                                                )}
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <User className="h-4 w-4" />
                                                        {doc.case.patient.user.name || doc.case.patient.user.email}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-4 w-4" />
                                                        {doc.case.treatmentType || 'Case'} - {doc.case.id.slice(0, 8)}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-4 w-4" />
                                                        {new Date(doc.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 ml-4">
                                            <a
                                                href={doc.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                title="View document"
                                            >
                                                <Eye className="h-5 w-5" />
                                            </a>
                                            <a
                                                href={doc.url}
                                                download={doc.name}
                                                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                                title="Download document"
                                            >
                                                <Download className="h-5 w-5" />
                                            </a>
                                            <button
                                                onClick={() => handleDeleteDocument(doc.id)}
                                                disabled={deleting === doc.id}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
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
                                                className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
                                            >
                                                View Case
                                            </button>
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

