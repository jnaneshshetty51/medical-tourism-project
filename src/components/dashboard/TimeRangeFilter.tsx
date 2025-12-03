'use client';

import { Calendar, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export type TimeRange = 
    | 'today'
    | '7d'
    | '30d'
    | '90d'
    | 'mtd'
    | 'ytd'
    | 'all'
    | 'custom';

interface TimeRangeFilterProps {
    value: TimeRange;
    onChange: (range: TimeRange, startDate?: string, endDate?: string) => void;
    startDate?: string;
    endDate?: string;
}

export default function TimeRangeFilter({
    value,
    onChange,
    startDate: propStartDate,
    endDate: propEndDate,
}: TimeRangeFilterProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [showCustom, setShowCustom] = useState(value === 'custom');
    const [customStartDate, setCustomStartDate] = useState(propStartDate || '');
    const [customEndDate, setCustomEndDate] = useState(propEndDate || '');
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Sync custom dates when props change
    useEffect(() => {
        if (value === 'custom') {
            setShowCustom(true);
            if (propStartDate) setCustomStartDate(propStartDate);
            if (propEndDate) setCustomEndDate(propEndDate);
        } else {
            setShowCustom(false);
        }
    }, [value, propStartDate, propEndDate]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleRangeChange = (range: TimeRange) => {
        if (range === 'custom') {
            setShowCustom(true);
            if (customStartDate && customEndDate) {
                onChange(range, customStartDate, customEndDate);
            }
        } else {
            setShowCustom(false);
            setIsOpen(false);
            onChange(range);
        }
    };

    const handleCustomDateChange = () => {
        if (customStartDate && customEndDate) {
            onChange('custom', customStartDate, customEndDate);
        }
    };

    const getRangeLabel = () => {
        switch (value) {
            case 'today':
                return 'Today';
            case '7d':
                return 'Last 7 days';
            case '30d':
                return 'Last 30 days';
            case '90d':
                return 'Last 90 days';
            case 'mtd':
                return 'Month to date';
            case 'ytd':
                return 'Year to date';
            case 'all':
                return 'All time';
            case 'custom':
                return customStartDate && customEndDate
                    ? `${new Date(customStartDate).toLocaleDateString()} - ${new Date(customEndDate).toLocaleDateString()}`
                    : 'Custom range';
            default:
                return 'Select range';
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <div className="relative">
                    <button
                        type="button"
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        <span className="text-sm font-medium text-gray-700">{getRangeLabel()}</span>
                        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50" style={{ maxWidth: 'calc(100vw - 2rem)' }}>
                <div className="p-2">
                    <button
                        type="button"
                        onClick={() => handleRangeChange('today')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === 'today' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        Today
                    </button>
                    <button
                        type="button"
                        onClick={() => handleRangeChange('7d')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === '7d' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        Last 7 days
                    </button>
                    <button
                        type="button"
                        onClick={() => handleRangeChange('30d')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === '30d' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        Last 30 days
                    </button>
                    <button
                        type="button"
                        onClick={() => handleRangeChange('90d')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === '90d' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        Last 90 days
                    </button>
                    <button
                        type="button"
                        onClick={() => handleRangeChange('mtd')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === 'mtd' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        Month to date
                    </button>
                    <button
                        type="button"
                        onClick={() => handleRangeChange('ytd')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === 'ytd' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        Year to date
                    </button>
                    <button
                        type="button"
                        onClick={() => handleRangeChange('all')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === 'all' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        All time
                    </button>
                    <div className="border-t border-gray-200 my-2"></div>
                    <button
                        type="button"
                        onClick={() => handleRangeChange('custom')}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm hover:bg-gray-100 ${
                            value === 'custom' ? 'bg-primary/10 text-primary-dark font-medium' : 'text-gray-700'
                        }`}
                    >
                        Custom range
                    </button>
                </div>

                {/* Custom Date Range Inputs */}
                {showCustom && (
                    <div className="p-3 border-t border-gray-200 bg-gray-50">
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={customStartDate}
                                    onChange={(e) => {
                                        setCustomStartDate(e.target.value);
                                        if (e.target.value && customEndDate) {
                                            onChange('custom', e.target.value, customEndDate);
                                        }
                                    }}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={customEndDate}
                                    onChange={(e) => {
                                        setCustomEndDate(e.target.value);
                                        if (customStartDate && e.target.value) {
                                            onChange('custom', customStartDate, e.target.value);
                                        }
                                    }}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                                />
                            </div>
                        </div>
                    </div>
                )}
                </div>
            )}
        </div>
    );
}

