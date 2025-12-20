'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Filter, X, Calendar } from 'lucide-react';
import styles from './CaseFilters.module.css';

interface CaseFiltersProps {
    staffUsers?: Array<{ id: string; name: string | null }>;
    showAssignedTo?: boolean; // For admin only
}

export default function CaseFilters({ staffUsers = [], showAssignedTo = false }: CaseFiltersProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [status, setStatus] = useState(searchParams.get('status') || 'all');
    const [treatmentType, setTreatmentType] = useState(searchParams.get('treatmentType') || 'all');
    const [country, setCountry] = useState(searchParams.get('country') || 'all');
    const [assignedTo, setAssignedTo] = useState(searchParams.get('assignedTo') || 'all');
    const [dateFrom, setDateFrom] = useState(searchParams.get('dateFrom') || '');
    const [dateTo, setDateTo] = useState(searchParams.get('dateTo') || '');
    const [showAdvanced, setShowAdvanced] = useState(false);

    // Common treatment types (can be fetched from API if needed)
    const treatmentTypes = [
        'Cardiac Surgery',
        'Orthopedic Surgery',
        'Cosmetic Surgery',
        'Dental Treatment',
        'Cancer Treatment',
        'Fertility Treatment',
        'Bariatric Surgery',
        'Eye Surgery',
        'Neurological Treatment',
        'General Consultation',
    ];

    // Common countries (can be fetched from API if needed)
    const countries = [
        'India',
        'Thailand',
        'Singapore',
        'Malaysia',
        'Turkey',
        'Mexico',
        'Costa Rica',
        'United States',
        'United Kingdom',
        'Germany',
        'South Korea',
        'Other',
    ];

    const statusOptions = [
        { value: 'all', label: 'All Statuses' },
        { value: 'PENDING_REVIEW', label: 'Pending Review' },
        { value: 'NEW', label: 'New' },
        { value: 'QUOTE_SHARED', label: 'Quote Shared' },
        { value: 'IN_PROGRESS', label: 'In Progress' },
        { value: 'CLOSED', label: 'Closed' },
    ];

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const applyFilters = () => {
        const params = new URLSearchParams();
        
        if (search) params.set('search', search);
        if (status !== 'all') params.set('status', status);
        if (treatmentType !== 'all') params.set('treatmentType', treatmentType);
        if (country !== 'all') params.set('country', country);
        if (showAssignedTo && assignedTo !== 'all') params.set('assignedTo', assignedTo);
        if (dateFrom) params.set('dateFrom', dateFrom);
        if (dateTo) params.set('dateTo', dateTo);
        
        // Reset to page 1 when filters change
        params.set('page', '1');
        
        router.push(`?${params.toString()}`);
    };

    const clearFilters = () => {
        setSearch('');
        setStatus('all');
        setTreatmentType('all');
        setCountry('all');
        setAssignedTo('all');
        setDateFrom('');
        setDateTo('');
        router.push('?page=1');
    };

    const hasActiveFilters = 
        search || 
        status !== 'all' || 
        treatmentType !== 'all' || 
        country !== 'all' || 
        (showAssignedTo && assignedTo !== 'all') ||
        dateFrom ||
        dateTo;

    return (
        <div className={styles.filtersContainer}>
            <form onSubmit={handleSubmit} className={styles.filtersForm}>
                {/* Basic Filters Row */}
                <div className={styles.basicFilters}>
                    {/* Search */}
                    <div className={styles.filterGroup}>
                        <div className={styles.searchWrapper}>
                            <Search size={18} className={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Search by ID, patient, treatment, city..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className={styles.searchInput}
                            />
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div className={styles.filterGroup}>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className={styles.filterSelect}
                        >
                            {statusOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Treatment Type Filter */}
                    <div className={styles.filterGroup}>
                        <select
                            value={treatmentType}
                            onChange={(e) => setTreatmentType(e.target.value)}
                            className={styles.filterSelect}
                        >
                            <option value="all">All Treatments</option>
                            {treatmentTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Country Filter */}
                    <div className={styles.filterGroup}>
                        <select
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            className={styles.filterSelect}
                        >
                            <option value="all">All Countries</option>
                            {countries.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Advanced Toggle */}
                    <button
                        type="button"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                        className={styles.advancedToggle}
                    >
                        <Filter size={16} />
                        Advanced
                        {hasActiveFilters && <span className={styles.activeBadge} />}
                    </button>

                    {/* Apply Button */}
                    <button type="submit" className={styles.applyButton}>
                        Apply Filters
                    </button>

                    {/* Clear Button */}
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className={styles.clearButton}
                        >
                            <X size={16} />
                            Clear
                        </button>
                    )}
                </div>

                {/* Advanced Filters */}
                {showAdvanced && (
                    <div className={styles.advancedFilters}>
                        {/* Assigned To (Admin only) */}
                        {showAssignedTo && (
                            <div className={styles.filterGroup}>
                                <label className={styles.filterLabel}>Assigned To</label>
                                <select
                                    value={assignedTo}
                                    onChange={(e) => setAssignedTo(e.target.value)}
                                    className={styles.filterSelect}
                                >
                                    <option value="all">All Staff</option>
                                    {staffUsers.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name || 'Unknown'}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Date Range */}
                        <div className={styles.dateRangeGroup}>
                            <div className={styles.filterGroup}>
                                <label className={styles.filterLabel}>
                                    <Calendar size={14} />
                                    From Date
                                </label>
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className={styles.dateInput}
                                />
                            </div>
                            <div className={styles.filterGroup}>
                                <label className={styles.filterLabel}>
                                    <Calendar size={14} />
                                    To Date
                                </label>
                                <input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className={styles.dateInput}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </form>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className={styles.activeFilters}>
                    <span className={styles.activeFiltersLabel}>Active filters:</span>
                    {search && (
                        <span className={styles.filterChip}>
                            Search: "{search}"
                            <button onClick={() => { setSearch(''); applyFilters(); }}>×</button>
                        </span>
                    )}
                    {status !== 'all' && (
                        <span className={styles.filterChip}>
                            Status: {statusOptions.find(o => o.value === status)?.label}
                            <button onClick={() => { setStatus('all'); applyFilters(); }}>×</button>
                        </span>
                    )}
                    {treatmentType !== 'all' && (
                        <span className={styles.filterChip}>
                            Treatment: {treatmentType}
                            <button onClick={() => { setTreatmentType('all'); applyFilters(); }}>×</button>
                        </span>
                    )}
                    {country !== 'all' && (
                        <span className={styles.filterChip}>
                            Country: {country}
                            <button onClick={() => { setCountry('all'); applyFilters(); }}>×</button>
                        </span>
                    )}
                    {showAssignedTo && assignedTo !== 'all' && (
                        <span className={styles.filterChip}>
                            Assigned: {staffUsers.find(u => u.id === assignedTo)?.name || 'Unknown'}
                            <button onClick={() => { setAssignedTo('all'); applyFilters(); }}>×</button>
                        </span>
                    )}
                    {(dateFrom || dateTo) && (
                        <span className={styles.filterChip}>
                            Date: {dateFrom || '...'} to {dateTo || '...'}
                            <button onClick={() => { setDateFrom(''); setDateTo(''); applyFilters(); }}>×</button>
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}

