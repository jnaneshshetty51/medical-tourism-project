'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Users, UserCheck, Mail, Calendar, Shield, MoreVertical, Edit2, Trash2, X, Check } from 'lucide-react';

interface TeamMember {
    id: string;
    userId: string;
    role: string;
    name: string | null;
    email: string | null;
    image: string | null;
    emailVerified: Date | null;
    joinedAt: Date;
    userCreatedAt: Date;
}

import { hospitalNavLinks } from '@/lib/hospitalNav';

const ROLE_COLORS: Record<string, string> = {
    COORDINATOR: 'bg-purple-100 text-purple-800 border-purple-200',
    BILLING: 'bg-blue-100 text-blue-800 border-blue-200',
    LIAISON: 'bg-green-100 text-green-800 border-green-200',
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
    COORDINATOR: 'Full access to manage cases, quotes, and team members',
    BILLING: 'Access to billing and financial information',
    LIAISON: 'Patient communication and case coordination',
};

export default function HospitalTeamPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [currentUserRole, setCurrentUserRole] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [editingRole, setEditingRole] = useState<string | null>(null);
    const [newRole, setNewRole] = useState<string>('');
    const [deletingMember, setDeletingMember] = useState<string | null>(null);
    const [showRoleMenu, setShowRoleMenu] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchTeamMembers();
        }
    }, [status, session, router]);

    // Close role menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('[data-role-menu]')) {
                setShowRoleMenu(null);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const fetchTeamMembers = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/hospital/team');
            if (res.ok) {
                const data = await res.json();
                setTeamMembers(data.teamMembers || []);
                setCurrentUserRole(data.currentUserRole || '');
            }
        } catch (error) {
            console.error('Error fetching team members:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateRole = async (memberId: string, role: string) => {
        try {
            const res = await fetch(`/api/hospital/team/${memberId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role }),
            });

            if (res.ok) {
                await fetchTeamMembers();
                setEditingRole(null);
                setShowRoleMenu(null);
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to update role');
            }
        } catch (error) {
            console.error('Error updating role:', error);
            alert('Failed to update role');
        }
    };

    const handleDeleteMember = async (memberId: string) => {
        if (!confirm('Are you sure you want to remove this team member?')) {
            return;
        }

        setDeletingMember(memberId);
        try {
            const res = await fetch(`/api/hospital/team/${memberId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await fetchTeamMembers();
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to remove team member');
            }
        } catch (error) {
            console.error('Error removing team member:', error);
            alert('Failed to remove team member');
        } finally {
            setDeletingMember(null);
        }
    };

    const canManageTeam = currentUserRole === 'COORDINATOR';
    const isCurrentUser = (userId: string) => session?.user?.id === userId;

    if (loading && teamMembers.length === 0) {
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
                <div className="mb-6 flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Team Management</h1>
                        <p className="text-gray-500">
                            View and manage your hospital team members
                            {!canManageTeam && ' (Coordinator access required to manage team)'}
                        </p>
                    </div>
                    {canManageTeam && (
                        <button
                            onClick={() => {
                                const email = prompt('Enter email address to invite:');
                                if (email) {
                                    fetch('/api/hospital/team/invite', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ email }),
                                    })
                                        .then(res => {
                                            return res.json().then(data => ({ ok: res.ok, data }));
                                        })
                                        .then(({ ok, data }) => {
                                            if (ok) {
                                                alert('Invitation sent!');
                                            } else {
                                                alert(data.error || 'Failed to send invitation');
                                            }
                                        });
                                }
                            }}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                        >
                            <Users className="w-4 h-4" />
                            Invite Member
                        </button>
                    )}
                </div>

                {/* Team Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-100 rounded-lg">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Members</p>
                                <p className="text-2xl font-bold text-gray-900">{teamMembers.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-purple-100 rounded-lg">
                                <Shield className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Coordinators</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {teamMembers.filter(m => m.role === 'COORDINATOR').length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-green-100 rounded-lg">
                                <UserCheck className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Active Members</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {teamMembers.filter(m => m.emailVerified).length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Team Members List */}
                {teamMembers.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-gray-500 text-lg mb-2">No team members found</p>
                        <p className="text-gray-400 text-sm">Team members will appear here once they join</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="p-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {teamMembers.map((member) => (
                                <div key={member.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4 flex-1">
                                            <div className="relative">
                                                {member.image ? (
                                                    <img
                                                        src={member.image}
                                                        alt={member.name || 'User'}
                                                        className="w-12 h-12 rounded-full"
                                                    />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                                                        <span className="text-gray-600 font-medium">
                                                            {(member.name || member.email || 'U')[0].toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                                {isCurrentUser(member.userId) && (
                                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-600 rounded-full border-2 border-white"></div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {member.name || 'Unnamed User'}
                                                        {isCurrentUser(member.userId) && (
                                                            <span className="ml-2 text-sm text-blue-600 font-normal">(You)</span>
                                                        )}
                                                    </h3>
                                                    {editingRole === member.id ? (
                                                        <div className="flex items-center gap-2">
                                                            <select
                                                                value={newRole}
                                                                onChange={(e) => setNewRole(e.target.value)}
                                                                className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-blue-500 focus:border-blue-500"
                                                                onBlur={() => {
                                                                    if (newRole && newRole !== member.role) {
                                                                        handleUpdateRole(member.id, newRole);
                                                                    } else {
                                                                        setEditingRole(null);
                                                                    }
                                                                }}
                                                                autoFocus
                                                            >
                                                                <option value="COORDINATOR">Coordinator</option>
                                                                <option value="BILLING">Billing</option>
                                                                <option value="LIAISON">Liaison</option>
                                                            </select>
                                                            <button
                                                                onClick={() => {
                                                                    if (newRole && newRole !== member.role) {
                                                                        handleUpdateRole(member.id, newRole);
                                                                    } else {
                                                                        setEditingRole(null);
                                                                    }
                                                                }}
                                                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                                                            >
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setEditingRole(null);
                                                                    setNewRole('');
                                                                }}
                                                                className="p-1 text-gray-400 hover:bg-gray-100 rounded"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span
                                                            className={`px-3 py-1 rounded-full text-xs font-medium border ${ROLE_COLORS[member.role] || ROLE_COLORS.LIAISON}`}
                                                            title={ROLE_DESCRIPTIONS[member.role]}
                                                        >
                                                            {member.role}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <Mail className="h-4 w-4" />
                                                        {member.email}
                                                    </span>
                                                    {member.emailVerified ? (
                                                        <span className="flex items-center gap-1 text-green-600">
                                                            <UserCheck className="h-4 w-4" />
                                                            Verified
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-amber-600">
                                                            <Mail className="h-4 w-4" />
                                                            Unverified
                                                        </span>
                                                    )}
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-4 w-4" />
                                                        Joined {new Date(member.joinedAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-2">
                                                    {ROLE_DESCRIPTIONS[member.role]}
                                                </p>
                                            </div>
                                        </div>
                                        {canManageTeam && !isCurrentUser(member.userId) && (
                                            <div className="relative ml-4" data-role-menu>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setShowRoleMenu(showRoleMenu === member.id ? null : member.id);
                                                    }}
                                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                                                >
                                                    <MoreVertical className="w-5 h-5" />
                                                </button>
                                                {showRoleMenu === member.id && (
                                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                                        <div className="py-1">
                                                            <button
                                                                onClick={() => {
                                                                    setEditingRole(member.id);
                                                                    setNewRole(member.role);
                                                                    setShowRoleMenu(null);
                                                                }}
                                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                                            >
                                                                <Edit2 className="w-4 h-4" />
                                                                Change Role
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setShowRoleMenu(null);
                                                                    handleDeleteMember(member.id);
                                                                }}
                                                                disabled={deletingMember === member.id}
                                                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 disabled:opacity-50"
                                                            >
                                                                {deletingMember === member.id ? (
                                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                                                                ) : (
                                                                    <Trash2 className="w-4 h-4" />
                                                                )}
                                                                Remove Member
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Role Information */}
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-blue-900 mb-2">Role Permissions</h3>
                    <div className="space-y-2 text-sm text-blue-800">
                        <div>
                            <span className="font-medium">Coordinator:</span> {ROLE_DESCRIPTIONS.COORDINATOR}
                        </div>
                        <div>
                            <span className="font-medium">Billing:</span> {ROLE_DESCRIPTIONS.BILLING}
                        </div>
                        <div>
                            <span className="font-medium">Liaison:</span> {ROLE_DESCRIPTIONS.LIAISON}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

