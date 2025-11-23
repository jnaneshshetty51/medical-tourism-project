'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'STAFF',
        phone: '',
    });
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, [search, role]);

    const fetchUsers = async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (role !== 'all') params.append('role', role);

            const res = await fetch(`/api/admin/users?${params}`);
            const data = await res.json();
            setUsers(data.users || []);
        } catch (error) {
            console.error('Error fetching users:', error);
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
                fetchUsers();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to delete user');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Failed to delete user');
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
                fetchUsers();
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to save user');
            }
        } catch (error) {
            console.error('Error saving user:', error);
            setError('Failed to save user');
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading users...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Users & Roles</h1>
                <div className={styles.headerActions}>
                    <span className={styles.count}>{users.length} users</span>
                    <button onClick={openCreateModal} className={styles.createBtn}>
                        + Invite User
                    </button>
                </div>
            </div>

            <div className={styles.filters}>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        fetchUsers();
                    }}
                    className={styles.searchForm}
                >
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className={styles.filterSelect}
                    >
                        <option value="all">All Roles</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="STAFF">Staff</option>
                    </select>
                    <button type="submit" className={styles.filterBtn}>
                        Filter
                    </button>
                    {(search || role !== 'all') && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                setRole('all');
                            }}
                            className={styles.clearBtn}
                        >
                            Clear
                        </button>
                    )}
                </form>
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
                                <th>User</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Assigned Cases</th>
                                <th>Status</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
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
                                                {user.phone && (
                                                    <div className={styles.userPhone}>
                                                        {user.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td>{user.email || '—'}</td>
                                    <td>
                                        <span
                                            className={`${styles.roleBadge} ${
                                                styles[`role_${user.role}`]
                                            }`}
                                        >
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={styles.caseCount}>
                                            {user._count.assignedCases}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={styles.statusBadge}>Active</span>
                                    </td>
                                    <td className={styles.date}>
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                    <td>
                                        <div className={styles.actions}>
                                            <button
                                                onClick={() => openEditModal(user)}
                                                className={styles.editBtn}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDelete(user.id, user.name)
                                                }
                                                className={styles.deleteBtn}
                                            >
                                                Delete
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
                            <h2>
                                {editingUser ? 'Edit User' : 'Invite New User'}
                            </h2>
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
