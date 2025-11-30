'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { UserPlus, Trash2, Mail, Phone, Shield, Building2, X, Plus, CheckCircle, AlertCircle, Upload } from 'lucide-react';

interface HospitalMember {
    id: string;
    userId: string;
    role: string;
    user: {
        id: string;
        name: string | null;
        email: string | null;
        phone: string | null;
        role: string;
        emailVerified: Date | null;
        createdAt: Date;
    };
    createdAt: Date;
}

interface Hospital {
    id: string;
    name: string;
}

export default function HospitalMembersPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const params = useParams();
    const hospitalId = params?.id as string;

    const [hospital, setHospital] = useState<Hospital | null>(null);
    const [members, setMembers] = useState<HospitalMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [processing, setProcessing] = useState<string | null>(null);
    const [bulkProcessing, setBulkProcessing] = useState(false);
    const [addForm, setAddForm] = useState({
        email: '',
        role: 'COORDINATOR',
        createUser: false,
        name: '',
        phone: '',
        password: '',
    });
    const [bulkUsers, setBulkUsers] = useState([
        { email: '', name: '', phone: '', role: 'COORDINATOR' },
    ]);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && hospitalId) {
            fetchMembers();
        }
    }, [status, router, hospitalId]);

    const fetchMembers = async () => {
        try {
            const res = await fetch(`/api/admin/hospitals/${hospitalId}/members`);
            if (res.ok) {
                const data = await res.json();
                setHospital(data.hospital);
                setMembers(data.members || []);
            }
        } catch (error) {
            console.error('Error fetching members:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddMember = async (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing('add');

        try {
            // If creating new user, create it first
            let userEmail = addForm.email;
            if (addForm.createUser) {
                if (!addForm.name || !addForm.password) {
                    alert('Name and password are required when creating a new user');
                    setProcessing(null);
                    return;
                }

                const createUserRes = await fetch('/api/admin/patients', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: addForm.name,
                        email: addForm.email,
                        phone: addForm.phone,
                        role: 'HOSPITAL',
                    }),
                });

                if (!createUserRes.ok) {
                    const error = await createUserRes.json();
                    alert(`Failed to create user: ${error.error || 'Unknown error'}`);
                    setProcessing(null);
                    return;
                }
            }

            // Add user to hospital
            const res = await fetch(`/api/admin/hospitals/${hospitalId}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: userEmail,
                    role: addForm.role,
                }),
            });

            if (res.ok) {
                alert('User added to hospital successfully!');
                setShowAddModal(false);
                setAddForm({
                    email: '',
                    role: 'COORDINATOR',
                    createUser: false,
                    name: '',
                    phone: '',
                    password: '',
                });
                fetchMembers();
            } else {
                const error = await res.json();
                alert(`Error: ${error.error || 'Failed to add user'}`);
            }
        } catch (error) {
            console.error('Error adding member:', error);
            alert('Failed to add user');
        } finally {
            setProcessing(null);
        }
    };

    const handleRemoveMember = async (memberId: string, userName: string) => {
        if (!confirm(`Are you sure you want to remove ${userName} from this hospital?`)) {
            return;
        }

        setProcessing(memberId);
        try {
            const res = await fetch(`/api/admin/hospitals/${hospitalId}/members?memberId=${memberId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                alert('User removed from hospital successfully');
                fetchMembers();
            } else {
                const error = await res.json();
                alert(`Error: ${error.error || 'Failed to remove user'}`);
            }
        } catch (error) {
            console.error('Error removing member:', error);
            alert('Failed to remove user');
        } finally {
            setProcessing(null);
        }
    };

    if (loading || status === 'loading') {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title={`Hospital Members - ${hospital?.name || ''}`}>
            <div className="p-6">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Hospital Team Members</h1>
                        <p className="text-gray-500 mt-1">
                            Manage users for <strong>{hospital?.name}</strong>
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowBulkModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            <Upload className="h-5 w-5" />
                            Bulk Add
                        </button>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <UserPlus className="h-5 w-5" />
                            Add Member
                        </button>
                    </div>
                </div>

                {/* Members List */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                    {members.length === 0 ? (
                        <div className="text-center py-12">
                            <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-gray-500 mb-4">No team members added yet</p>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                <Plus className="h-5 w-5" />
                                Add First Member
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-200">
                            {members.map((member) => (
                                <div key={member.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4 flex-1">
                                            <div className="p-3 bg-blue-100 rounded-lg">
                                                <Shield className="h-6 w-6 text-blue-600" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {member.user.name || 'No Name'}
                                                    </h3>
                                                    <span
                                                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            member.role === 'COORDINATOR'
                                                                ? 'bg-purple-100 text-purple-800'
                                                                : member.role === 'BILLING'
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-blue-100 text-blue-800'
                                                        }`}
                                                    >
                                                        {member.role}
                                                    </span>
                                                    {member.user.emailVerified ? (
                                                        <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                                            <CheckCircle className="h-3 w-3" />
                                                            Verified
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                                                            <AlertCircle className="h-3 w-3" />
                                                            Unverified
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="space-y-1 text-sm text-gray-600">
                                                    <p className="flex items-center gap-2">
                                                        <Mail className="h-4 w-4 text-gray-400" />
                                                        {member.user.email}
                                                    </p>
                                                    {member.user.phone && (
                                                        <p className="flex items-center gap-2">
                                                            <Phone className="h-4 w-4 text-gray-400" />
                                                            {member.user.phone}
                                                        </p>
                                                    )}
                                                    <p className="text-xs text-gray-500 mt-2">
                                                        Added: {new Date(member.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveMember(member.id, member.user.name || 'this user')}
                                            disabled={processing === member.id}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                            title="Remove member"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Add Member Modal */}
                {showAddModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">Add Team Member</h2>
                                    <button
                                        onClick={() => {
                                            setShowAddModal(false);
                                            setAddForm({
                                                email: '',
                                                role: 'COORDINATOR',
                                                createUser: false,
                                                name: '',
                                                phone: '',
                                                password: '',
                                            });
                                        }}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="h-6 w-6" />
                                    </button>
                                </div>

                                <form onSubmit={handleAddMember} className="space-y-4">
                                    <div>
                                        <label className="flex items-center gap-2 mb-2">
                                            <input
                                                type="checkbox"
                                                checked={addForm.createUser}
                                                onChange={(e) => setAddForm({ ...addForm, createUser: e.target.checked })}
                                                className="rounded"
                                            />
                                            <span className="text-sm font-medium text-gray-700">
                                                Create new user account
                                            </span>
                                        </label>
                                        <p className="text-xs text-gray-500 ml-6">
                                            Check this if the user doesn't have an account yet
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Email Address *
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={addForm.email}
                                            onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="user@example.com"
                                        />
                                    </div>

                                    {addForm.createUser && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Full Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    required={addForm.createUser}
                                                    value={addForm.name}
                                                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                    placeholder="John Doe"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Phone Number
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={addForm.phone}
                                                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                                    placeholder="+1 234 567 8900"
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Role *
                                        </label>
                                        <select
                                            required
                                            value={addForm.role}
                                            onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="COORDINATOR">Coordinator</option>
                                            <option value="BILLING">Billing Manager</option>
                                            <option value="LIAISON">Patient Liaison</option>
                                        </select>
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        <button
                                            type="submit"
                                            disabled={processing === 'add'}
                                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {processing === 'add' ? 'Adding...' : 'Add Member'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowAddModal(false);
                                                setAddForm({
                                                    email: '',
                                                    role: 'COORDINATOR',
                                                    createUser: false,
                                                    name: '',
                                                    phone: '',
                                                    password: '',
                                                });
                                            }}
                                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Bulk Add Modal */}
                {showBulkModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">Bulk Add Members</h2>
                                    <button
                                        onClick={() => {
                                            setShowBulkModal(false);
                                            setBulkUsers([{ email: '', name: '', phone: '', role: 'COORDINATOR' }]);
                                        }}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="h-6 w-6" />
                                    </button>
                                </div>

                                <div className="mb-4 space-y-3">
                                    {bulkUsers.map((user, index) => (
                                        <div key={index} className="grid grid-cols-12 gap-2 items-end p-3 bg-gray-50 rounded-lg">
                                            <div className="col-span-4">
                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                    Email *
                                                </label>
                                                <input
                                                    type="email"
                                                    required
                                                    value={user.email}
                                                    onChange={(e) => {
                                                        const updated = [...bulkUsers];
                                                        updated[index].email = e.target.value;
                                                        setBulkUsers(updated);
                                                    }}
                                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md"
                                                    placeholder="user@example.com"
                                                />
                                            </div>
                                            <div className="col-span-3">
                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                    Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={user.name}
                                                    onChange={(e) => {
                                                        const updated = [...bulkUsers];
                                                        updated[index].name = e.target.value;
                                                        setBulkUsers(updated);
                                                    }}
                                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md"
                                                    placeholder="John Doe"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                    Phone
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={user.phone}
                                                    onChange={(e) => {
                                                        const updated = [...bulkUsers];
                                                        updated[index].phone = e.target.value;
                                                        setBulkUsers(updated);
                                                    }}
                                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md"
                                                    placeholder="+1234567890"
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                    Role
                                                </label>
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => {
                                                        const updated = [...bulkUsers];
                                                        updated[index].role = e.target.value;
                                                        setBulkUsers(updated);
                                                    }}
                                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md"
                                                >
                                                    <option value="COORDINATOR">Coordinator</option>
                                                    <option value="BILLING">Billing</option>
                                                    <option value="LIAISON">Liaison</option>
                                                </select>
                                            </div>
                                            <div className="col-span-1">
                                                {bulkUsers.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setBulkUsers(bulkUsers.filter((_, i) => i !== index));
                                                        }}
                                                        className="w-full px-2 py-1 text-red-600 hover:bg-red-50 rounded-md"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setBulkUsers([...bulkUsers, { email: '', name: '', phone: '', role: 'COORDINATOR' }])}
                                        className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                    >
                                        + Add Another Row
                                    </button>
                                </div>

                                <div className="flex gap-3 pt-4 border-t">
                                    <button
                                        onClick={async () => {
                                            setBulkProcessing(true);
                                            try {
                                                const validUsers = bulkUsers.filter(u => u.email && u.name);
                                                if (validUsers.length === 0) {
                                                    alert('Please add at least one valid user');
                                                    setBulkProcessing(false);
                                                    return;
                                                }

                                                const res = await fetch(`/api/admin/hospitals/${hospitalId}/members/bulk`, {
                                                    method: 'POST',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ users: validUsers }),
                                                });

                                                const data = await res.json();
                                                if (res.ok) {
                                                    alert(`Bulk operation complete: ${data.summary.created} created, ${data.summary.added} added, ${data.summary.errors} errors`);
                                                    setShowBulkModal(false);
                                                    setBulkUsers([{ email: '', name: '', phone: '', role: 'COORDINATOR' }]);
                                                    fetchMembers();
                                                } else {
                                                    alert(`Error: ${data.error || 'Failed to add users'}`);
                                                }
                                            } catch (error) {
                                                console.error('Error bulk adding:', error);
                                                alert('Failed to add users');
                                            } finally {
                                                setBulkProcessing(false);
                                            }
                                        }}
                                        disabled={bulkProcessing}
                                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                    >
                                        {bulkProcessing ? 'Processing...' : 'Add All Users'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowBulkModal(false);
                                            setBulkUsers([{ email: '', name: '', phone: '', role: 'COORDINATOR' }]);
                                        }}
                                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Back Button */}
                <div className="mt-6">
                    <button
                        onClick={() => router.push(`/admin/hospitals/${hospitalId}`)}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                        ← Back to Hospital Details
                    </button>
                </div>
            </div>
        </AdminLayout>
    );
}

