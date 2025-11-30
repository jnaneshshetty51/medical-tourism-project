'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';
import { FileTemplate, Plus, Trash2, Edit2, X, Save, Check } from 'lucide-react';

interface QuoteTemplate {
    id: string;
    name: string;
    template: {
        procedureName: string;
        costMin: string;
        costMax: string;
        currency: string;
        hospitalStayDays: string;
        totalStayDays: string;
        roomType: string;
        inclusions: string;
        exclusions: string;
        notes: string;
        validUntil: string;
        termsAndConditions: string;
        costBreakdown: {
            procedure: string;
            stay: string;
            medications: string;
            misc: string;
        };
    };
    createdAt: string;
    updatedAt: string;
}

export default function QuoteTemplatesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [templates, setTemplates] = useState<QuoteTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        procedureName: '',
        costMin: '',
        costMax: '',
        currency: 'USD',
        hospitalStayDays: '',
        totalStayDays: '',
        roomType: '',
        inclusions: '',
        exclusions: '',
        notes: '',
        validUntil: '',
        termsAndConditions: '',
        costBreakdown: {
            procedure: '',
            stay: '',
            medications: '',
            misc: '',
        },
    });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchTemplates();
        }
    }, [status, session, router]);

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/hospital/quotes/templates');
            if (res.ok) {
                const data = await res.json();
                setTemplates(data.templates || []);
            }
        } catch (error) {
            console.error('Error fetching templates:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTemplate = async () => {
        if (!formData.name.trim()) {
            alert('Please enter a template name');
            return;
        }

        setSaving(true);
        try {
            const res = await fetch('/api/hospital/quotes/templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    template: {
                        procedureName: formData.procedureName,
                        costMin: formData.costMin,
                        costMax: formData.costMax,
                        currency: formData.currency,
                        hospitalStayDays: formData.hospitalStayDays,
                        totalStayDays: formData.totalStayDays,
                        roomType: formData.roomType,
                        inclusions: formData.inclusions,
                        exclusions: formData.exclusions,
                        notes: formData.notes,
                        validUntil: formData.validUntil,
                        termsAndConditions: formData.termsAndConditions,
                        costBreakdown: formData.costBreakdown,
                    },
                }),
            });

            if (res.ok) {
                await fetchTemplates();
                setShowCreateModal(false);
                resetForm();
                alert('Template created successfully!');
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to create template');
            }
        } catch (error) {
            console.error('Error creating template:', error);
            alert('Failed to create template');
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateTemplate = async (templateId: string) => {
        setSaving(true);
        try {
            const res = await fetch(`/api/hospital/quotes/templates/${templateId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    template: {
                        procedureName: formData.procedureName,
                        costMin: formData.costMin,
                        costMax: formData.costMax,
                        currency: formData.currency,
                        hospitalStayDays: formData.hospitalStayDays,
                        totalStayDays: formData.totalStayDays,
                        roomType: formData.roomType,
                        inclusions: formData.inclusions,
                        exclusions: formData.exclusions,
                        notes: formData.notes,
                        validUntil: formData.validUntil,
                        termsAndConditions: formData.termsAndConditions,
                        costBreakdown: formData.costBreakdown,
                    },
                }),
            });

            if (res.ok) {
                await fetchTemplates();
                setEditingTemplate(null);
                resetForm();
                alert('Template updated successfully!');
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to update template');
            }
        } catch (error) {
            console.error('Error updating template:', error);
            alert('Failed to update template');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteTemplate = async (templateId: string) => {
        if (!confirm('Are you sure you want to delete this template?')) {
            return;
        }

        setDeleting(templateId);
        try {
            const res = await fetch(`/api/hospital/quotes/templates/${templateId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await fetchTemplates();
            } else {
                alert('Failed to delete template');
            }
        } catch (error) {
            console.error('Error deleting template:', error);
            alert('Failed to delete template');
        } finally {
            setDeleting(null);
        }
    };

    const startEdit = (template: QuoteTemplate) => {
        setEditingTemplate(template.id);
        setFormData({
            name: template.name,
            ...template.template,
            costMin: template.template.costMin || '',
            costMax: template.template.costMax || '',
            hospitalStayDays: template.template.hospitalStayDays || '',
            totalStayDays: template.template.totalStayDays || '',
            costBreakdown: template.template.costBreakdown || {
                procedure: '',
                stay: '',
                medications: '',
                misc: '',
            },
        });
    };

    const resetForm = () => {
        setFormData({
            name: '',
            procedureName: '',
            costMin: '',
            costMax: '',
            currency: 'USD',
            hospitalStayDays: '',
            totalStayDays: '',
            roomType: '',
            inclusions: '',
            exclusions: '',
            notes: '',
            validUntil: '',
            termsAndConditions: '',
            costBreakdown: {
                procedure: '',
                stay: '',
                medications: '',
                misc: '',
            },
        });
    };

    if (loading && templates.length === 0) {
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
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Quote Templates</h1>
                        <p className="text-gray-500">Create and manage reusable quote templates</p>
                    </div>
                    <button
                        onClick={() => {
                            resetForm();
                            setShowCreateModal(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        <Plus className="w-5 h-5" />
                        New Template
                    </button>
                </div>

                {/* Templates List */}
                {templates.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <FileTemplate className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-gray-500 text-lg mb-2">No templates yet</p>
                        <p className="text-gray-400 text-sm mb-4">Create your first template to speed up quote creation</p>
                        <button
                            onClick={() => {
                                resetForm();
                                setShowCreateModal(true);
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <Plus className="w-5 h-5" />
                            Create Template
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {templates.map((template) => (
                            <div key={template.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                {editingTemplate === template.id ? (
                                    <div className="space-y-3">
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Template name"
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleUpdateTemplate(template.id)}
                                                disabled={saving || !formData.name.trim()}
                                                className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm flex items-center justify-center gap-2"
                                            >
                                                <Check className="w-4 h-4" />
                                                Save
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setEditingTemplate(null);
                                                    resetForm();
                                                }}
                                                className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex-1">
                                                <h3 className="text-lg font-semibold text-gray-900 mb-1">{template.name}</h3>
                                                <p className="text-sm text-gray-500">
                                                    {template.template.procedureName || 'No procedure name'}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => startEdit(template)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                                                    title="Edit template"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteTemplate(template.id)}
                                                    disabled={deleting === template.id}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                                                    title="Delete template"
                                                >
                                                    {deleting === template.id ? (
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                                                    ) : (
                                                        <Trash2 className="w-4 h-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-2 text-sm text-gray-600">
                                            {template.template.costMin && template.template.costMax && (
                                                <p>
                                                    <span className="font-medium">Cost:</span>{' '}
                                                    {template.template.currency} {template.template.costMin} - {template.template.costMax}
                                                </p>
                                            )}
                                            {template.template.roomType && (
                                                <p>
                                                    <span className="font-medium">Room:</span> {template.template.roomType}
                                                </p>
                                            )}
                                            {template.template.hospitalStayDays && (
                                                <p>
                                                    <span className="font-medium">Hospital Stay:</span> {template.template.hospitalStayDays} days
                                                </p>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-4">
                                            Updated {new Date(template.updatedAt).toLocaleDateString()}
                                        </p>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Create/Edit Modal */}
                {(showCreateModal || editingTemplate) && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">
                                        {editingTemplate ? 'Edit Template' : 'Create New Template'}
                                    </h2>
                                    <button
                                        onClick={() => {
                                            setShowCreateModal(false);
                                            setEditingTemplate(null);
                                            resetForm();
                                        }}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Template Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g., Heart Surgery - Standard"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Procedure Name
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.procedureName}
                                                onChange={(e) => setFormData({ ...formData, procedureName: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Room Type
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.roomType}
                                                onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Cost Min
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.costMin}
                                                onChange={(e) => setFormData({ ...formData, costMin: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Cost Max
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.costMax}
                                                onChange={(e) => setFormData({ ...formData, costMax: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Currency
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.currency}
                                                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Hospital Stay Days
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.hospitalStayDays}
                                                onChange={(e) => setFormData({ ...formData, hospitalStayDays: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Total Stay Days
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.totalStayDays}
                                                onChange={(e) => setFormData({ ...formData, totalStayDays: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Inclusions
                                        </label>
                                        <textarea
                                            value={formData.inclusions}
                                            onChange={(e) => setFormData({ ...formData, inclusions: e.target.value })}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Exclusions
                                        </label>
                                        <textarea
                                            value={formData.exclusions}
                                            onChange={(e) => setFormData({ ...formData, exclusions: e.target.value })}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Notes
                                        </label>
                                        <textarea
                                            value={formData.notes}
                                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                            rows={2}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Terms & Conditions
                                        </label>
                                        <textarea
                                            value={formData.termsAndConditions}
                                            onChange={(e) => setFormData({ ...formData, termsAndConditions: e.target.value })}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Cost Breakdown
                                        </label>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                                <label className="block text-xs text-gray-600 mb-1">Procedure</label>
                                                <input
                                                    type="number"
                                                    value={formData.costBreakdown.procedure}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        costBreakdown: { ...formData.costBreakdown, procedure: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-600 mb-1">Stay</label>
                                                <input
                                                    type="number"
                                                    value={formData.costBreakdown.stay}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        costBreakdown: { ...formData.costBreakdown, stay: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-600 mb-1">Medications</label>
                                                <input
                                                    type="number"
                                                    value={formData.costBreakdown.medications}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        costBreakdown: { ...formData.costBreakdown, medications: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-600 mb-1">Misc</label>
                                                <input
                                                    type="number"
                                                    value={formData.costBreakdown.misc}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        costBreakdown: { ...formData.costBreakdown, misc: e.target.value }
                                                    })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 pt-4 border-t">
                                        <button
                                            onClick={() => editingTemplate ? handleUpdateTemplate(editingTemplate) : handleCreateTemplate()}
                                            disabled={saving || !formData.name.trim()}
                                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {saving ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4" />
                                                    {editingTemplate ? 'Update Template' : 'Create Template'}
                                                </>
                                            )}
                                        </button>
                                        <button
                                            onClick={() => {
                                                setShowCreateModal(false);
                                                setEditingTemplate(null);
                                                resetForm();
                                            }}
                                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

