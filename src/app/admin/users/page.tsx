'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Users,
    Search,
    Filter,
    Plus,
    Edit,
    Trash2,
    MoreVertical,
    CheckCircle2,
    XCircle,
    Mail,
    Phone,
    Calendar,
    Shield,
    UserCheck,
    UserX,
    Download,
    Upload,
    RefreshCw,
    ChevronDown,
    ChevronUp,
    AlertCircle
} from 'lucide-react';
import styles from './users.module.css';

interface User {
    id: string;
    name: string | null;
    email: string | null;
    role: string;
    phone: string | null;
    createdAt: string;
    _count: {
        assignedCases: number;
        createdCases: number;
    };
}

export default function UsersPage() {
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [role, setRole] = useState('all');
    const [sortBy, setSortBy] = useState<'name' | 'email' | 'createdAt'>('createdAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [showModal, setShowModal] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'STAFF',
        phone: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchUsers();
    }, [search, role, sortBy, sortOrder]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (role !== 'all') params.append('role', role);

            const res = await fetch(`/api/admin/users?${params}`);
            const data = await res.json();
            let fetchedUsers = data.users || [];
            
            // Client-side sorting
            fetchedUsers.sort((a: User, b: User) => {
                let aValue: any, bValue: any;
                
                switch (sortBy) {
                    case 'name':
                        aValue = a.name || '';
                        bValue = b.name || '';
                        break;
                    case 'email':
                        aValue = a.email || '';
                        bValue = b.email || '';
                        break;
                    case 'createdAt':
                        aValue = new Date(a.createdAt).getTime();
                        bValue = new Date(b.createdAt).getTime();
                        break;
                    default:
                        return 0;
                }
                
                if (sortOrder === 'asc') {
                    return aValue > bValue ? 1 : -1;
                } else {
                    return aValue < bValue ? 1 : -1;
                }
            });
            
            setUsers(fetchedUsers);
        } catch (error) {
            console.error('Error fetching users:', error);
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, name: string | null) => {
        if (!confirm(`Are you sure you want to delete ${name || 'this user'}?`)) return;

        try {
            const res = await fetch(`/api/admin/users/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                setSuccess(`User ${name || 'deleted'} successfully`);
                setTimeout(() => setSuccess(''), 3000);
                fetchUsers();
                setSelectedUsers(new Set());
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to delete user');
                setTimeout(() => setError(''), 5000);
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            setError('Failed to delete user');
            setTimeout(() => setError(''), 5000);
        }
    };

    const handleBulkDelete = async () => {
        if (selectedUsers.size === 0) return;
        if (!confirm(`Are you sure you want to delete ${selectedUsers.size} user(s)?`)) return;

        try {
            const deletePromises = Array.from(selectedUsers).map(id =>
                fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
            );
            
            await Promise.all(deletePromises);
            setSuccess(`Successfully deleted ${selectedUsers.size} user(s)`);
            setTimeout(() => setSuccess(''), 3000);
            fetchUsers();
            setSelectedUsers(new Set());
        } catch (error) {
            console.error('Error deleting users:', error);
            setError('Failed to delete users');
            setTimeout(() => setError(''), 5000);
        }
    };

    const toggleUserSelection = (id: string) => {
        const newSelected = new Set(selectedUsers);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedUsers(newSelected);
    };

    const toggleSelectAll = () => {
        if (selectedUsers.size === users.length) {
            setSelectedUsers(new Set());
        } else {
            setSelectedUsers(new Set(users.map(u => u.id)));
        }
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setFormData({
            name: '',
            email: '',
            password: '',
            role: 'STAFF',
            phone: '',
        });
        setError('');
        setShowModal(true);
    };

    const openEditModal = (user: User) => {
        setEditingUser(user);
        setFormData({
            name: user.name || '',
            email: user.email || '',
            password: '',
            role: user.role,
            phone: user.phone || '',
        });
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!formData.name || !formData.email) {
            setError('Name and email are required');
            return;
        }

        if (!editingUser && !formData.password) {
            setError('Password is required for new users');
            return;
        }

        try {
            const url = editingUser
                ? `/api/admin/users/${editingUser.id}`
                : '/api/admin/users';
            const method = editingUser ? 'PUT' : 'POST';

            const body: any = {
                name: formData.name,
                email: formData.email,
                role: formData.role,
                phone: formData.phone || null,
            };

            if (formData.password) {
                body.password = formData.password;
            }

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (res.ok) {
                setShowModal(false);
                setSuccess(editingUser ? 'User updated successfully' : 'User created successfully');
                setTimeout(() => setSuccess(''), 3000);
                fetchUsers();
                setSelectedUsers(new Set());
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to save user');
            }
        } catch (error) {
            console.error('Error saving user:', error);
            setError('Failed to save user');
        }
    };

    const sortedUsers = [...users];

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loadingState}>
                    <RefreshCw className={styles.loadingSpinner} />
                    <p>Loading users...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <Users className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Users & Roles</h1>
                            <p className={styles.subtitle}>Manage admin users and their permissions</p>
                        </div>
                    </div>
                    <div className={styles.headerActions}>
                        <button onClick={fetchUsers} className={styles.refreshBtn} title="Refresh">
                            <RefreshCw className={styles.buttonIcon} />
                        </button>
                        <button onClick={openCreateModal} className={styles.createBtn}>
                            <Plus className={styles.buttonIcon} />
                            Invite User
                        </button>
                    </div>
                </div>
            </div>

            {(error || success) && (
                <div className={`${styles.message} ${error ? styles.error : styles.success}`}>
                    {error ? (
                        <AlertCircle className={styles.messageIcon} />
                    ) : (
                        <CheckCircle2 className={styles.messageIcon} />
                    )}
                    <span>{error || success}</span>
                </div>
            )}

            {selectedUsers.size > 0 && (
                <div className={styles.bulkActions}>
                    <span className={styles.bulkCount}>
                        {selectedUsers.size} user{selectedUsers.size > 1 ? 's' : ''} selected
                    </span>
                    <button onClick={handleBulkDelete} className={styles.bulkDeleteBtn}>
                        <Trash2 className={styles.buttonIcon} />
                        Delete Selected
                    </button>
                    <button onClick={() => setSelectedUsers(new Set())} className={styles.bulkCancelBtn}>
                        Clear Selection
                    </button>
                </div>
            )}

            <div className={styles.filters}>
                <div className={styles.searchBar}>
                    <div className={styles.searchWrapper}>
                        <Search className={styles.searchIcon} />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={styles.searchInput}
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`${styles.filterToggle} ${showFilters ? styles.active : ''}`}
                    >
                        <Filter className={styles.buttonIcon} />
                        Filters
                        {showFilters ? <ChevronUp /> : <ChevronDown />}
                    </button>
                </div>

                {showFilters && (
                    <div className={styles.filterPanel}>
                        <div className={styles.filterGroup}>
                            <label>Role</label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className={styles.filterSelect}
                            >
                                <option value="all">All Roles</option>
                                <option value="SUPER_ADMIN">Super Admin</option>
                                <option value="STAFF">Staff</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <label>Sort By</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                                className={styles.filterSelect}
                            >
                                <option value="createdAt">Date Joined</option>
                                <option value="name">Name</option>
                                <option value="email">Email</option>
                            </select>
                        </div>

                        <div className={styles.filterGroup}>
                            <label>Order</label>
                            <select
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value as any)}
                                className={styles.filterSelect}
                            >
                                <option value="desc">Newest First</option>
                                <option value="asc">Oldest First</option>
                            </select>
                        </div>

                        {(search || role !== 'all') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setRole('all');
                                    setSortBy('createdAt');
                                    setSortOrder('desc');
                                }}
                                className={styles.clearBtn}
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className={styles.stats}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon}>
                        <Users />
                    </div>
                    <div className={styles.statContent}>
                        <div className={styles.statValue}>{users.length}</div>
                        <div className={styles.statLabel}>Total Users</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon}>
                        <Shield />
                    </div>
                    <div className={styles.statContent}>
                        <div className={styles.statValue}>
                            {users.filter(u => u.role === 'SUPER_ADMIN').length}
                        </div>
                        <div className={styles.statLabel}>Super Admins</div>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon}>
                        <UserCheck />
                    </div>
                    <div className={styles.statContent}>
                        <div className={styles.statValue}>
                            {users.filter(u => u.role === 'STAFF').length}
                        </div>
                        <div className={styles.statLabel}>Staff Members</div>
                    </div>
                </div>
            </div>

            {users.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>👤</div>
                    <h3>No users found</h3>
                    <p>
                        {search || role !== 'all'
                            ? 'No users match your search criteria.'
                            : 'No admin users found. Create your first user to get started.'}
                    </p>
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th className={styles.checkboxColumn}>
                                    <input
                                        type="checkbox"
                                        checked={selectedUsers.size === users.length && users.length > 0}
                                        onChange={toggleSelectAll}
                                        className={styles.checkbox}
                                    />
                                </th>
                                <th>User</th>
                                <th>Contact</th>
                                <th>Role</th>
                                <th>Cases</th>
                                <th>Status</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedUsers.map((user) => (
                                <tr 
                                    key={user.id}
                                    className={selectedUsers.has(user.id) ? styles.selectedRow : ''}
                                >
                                    <td className={styles.checkboxColumn}>
                                        <input
                                            type="checkbox"
                                            checked={selectedUsers.has(user.id)}
                                            onChange={() => toggleUserSelection(user.id)}
                                            className={styles.checkbox}
                                        />
                                    </td>
                                    <td>
                                        <div className={styles.userInfo}>
                                            <div className={styles.avatar}>
                                                {user.name?.[0]?.toUpperCase() ||
                                                    user.email?.[0]?.toUpperCase() ||
                                                    'U'}
                                            </div>
                                            <div className={styles.userDetails}>
                                                <div className={styles.userName}>
                                                    {user.name || 'Unnamed User'}
                                                </div>
                                                <div className={styles.userEmail}>
                                                    {user.email || '—'}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.contactInfo}>
                                            {user.phone && (
                                                <div className={styles.contactItem}>
                                                    <Phone className={styles.contactIcon} />
                                                    {user.phone}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <span
                                            className={`${styles.roleBadge} ${
                                                styles[`role_${user.role}`]
                                            }`}
                                        >
                                            <Shield className={styles.badgeIcon} />
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td>
                                        <div className={styles.caseInfo}>
                                            <span className={styles.caseCount}>
                                                {user._count.assignedCases}
                                            </span>
                                            <span className={styles.caseLabel}>assigned</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={styles.statusBadge}>
                                            <CheckCircle2 className={styles.statusIcon} />
                                            Active
                                        </span>
                                    </td>
                                    <td className={styles.date}>
                                        <div className={styles.dateInfo}>
                                            <Calendar className={styles.dateIcon} />
                                            {new Date(user.createdAt).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.actions}>
                                            <button
                                                onClick={() => openEditModal(user)}
                                                className={styles.editBtn}
                                                title="Edit user"
                                            >
                                                <Edit className={styles.actionIcon} />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDelete(user.id, user.name)
                                                }
                                                className={styles.deleteBtn}
                                                title="Delete user"
                                            >
                                                <Trash2 className={styles.actionIcon} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create/Edit Modal */}
            {showModal && (
                <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div
                        className={styles.modal}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={styles.modalHeader}>
                            <div className={styles.modalHeaderContent}>
                                <div className={styles.modalIcon}>
                                    {editingUser ? <Edit /> : <Plus />}
                                </div>
                                <div>
                                    <h2>
                                        {editingUser ? 'Edit User' : 'Invite New User'}
                                    </h2>
                                    <p className={styles.modalSubtitle}>
                                        {editingUser 
                                            ? 'Update user information and permissions'
                                            : 'Create a new admin user account'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className={styles.modalClose}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.modalForm}>
                            {error && <div className={styles.error}>{error}</div>}

                            <div className={styles.field}>
                                <label htmlFor="name">Name *</label>
                                <input
                                    type="text"
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="email">Email *</label>
                                <input
                                    type="email"
                                    id="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="password">
                                    Password {editingUser ? '(leave blank to keep current)' : '*'}
                                </label>
                                <input
                                    type="password"
                                    id="password"
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({ ...formData, password: e.target.value })
                                    }
                                    required={!editingUser}
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="role">Role *</label>
                                <select
                                    id="role"
                                    value={formData.role}
                                    onChange={(e) =>
                                        setFormData({ ...formData, role: e.target.value })
                                    }
                                    required
                                >
                                    <option value="STAFF">Staff</option>
                                    <option value="SUPER_ADMIN">Super Admin</option>
                                </select>
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="phone">Phone</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) =>
                                        setFormData({ ...formData, phone: e.target.value })
                                    }
                                />
                            </div>

                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className={styles.cancelBtn}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className={styles.saveBtn}>
                                    {editingUser ? 'Update' : 'Create'} User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
