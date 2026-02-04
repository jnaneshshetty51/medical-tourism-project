'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { casesService, Case } from '@/lib/api/cases';
import { DataTable } from '@/components/common/DataTable';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { FolderOpen, Eye, CheckSquare, Square, MoreVertical, GitMerge, Lock, Unlock, Pause, Play, X, UserPlus, Tag, Download, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { exportToCSV, exportToJSON } from '@/utils/export';

export default function CasesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [stageFilter, setStageFilter] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedCases, setSelectedCases] = useState<Set<string>>(new Set());
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  const [bulkAction, setBulkAction] = useState<'assign' | 'status' | 'lock' | 'unlock' | 'pause' | 'resume' | 'cancel' | null>(null);
  const [mergeTarget, setMergeTarget] = useState<string>('');
  const [mergeReason, setMergeReason] = useState('');
  const [bulkActionReason, setBulkActionReason] = useState('');
  const [bulkActionData, setBulkActionData] = useState<any>({});

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['cases', page, search, statusFilter, stageFilter],
    queryFn: () =>
      casesService.getAll({
        page,
        pageSize: 20,
        search: search || undefined,
        status: statusFilter || undefined,
        stage: stageFilter || undefined,
      }),
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const mergeMutation = useMutation({
    mutationFn: casesService.merge,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      setShowMergeModal(false);
      setSelectedCases(new Set());
      setMergeTarget('');
      setMergeReason('');
    },
  });

  const bulkActionMutation = useMutation({
    mutationFn: casesService.bulkAction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
      setShowBulkActionModal(false);
      setSelectedCases(new Set());
      setBulkAction(null);
      setBulkActionReason('');
      setBulkActionData({});
    },
  });

  const toggleSelectAll = () => {
    if (selectedCases.size === data?.cases.length) {
      setSelectedCases(new Set());
    } else {
      setSelectedCases(new Set(data?.cases.map(c => c.id) || []));
    }
  };

  const toggleSelectCase = (caseId: string) => {
    const newSelected = new Set(selectedCases);
    if (newSelected.has(caseId)) {
      newSelected.delete(caseId);
    } else {
      newSelected.add(caseId);
    }
    setSelectedCases(newSelected);
  };

  const handleMerge = () => {
    if (selectedCases.size < 2) {
      alert('Please select at least 2 cases to merge');
      return;
    }
    const sourceIds = Array.from(selectedCases);
    const targetId = mergeTarget || sourceIds[0];
    const sourceCaseIds = sourceIds.filter(id => id !== targetId);
    
    if (sourceCaseIds.length === 0) {
      alert('Please select a target case different from source cases');
      return;
    }

    if (!mergeReason.trim()) {
      alert('Please provide a reason for merging');
      return;
    }

    mergeMutation.mutate({
      sourceCaseIds,
      targetCaseId: targetId,
      reason: mergeReason,
    });
  };

  const handleBulkAction = () => {
    if (selectedCases.size === 0) {
      alert('Please select at least one case');
      return;
    }

    if (!bulkAction) {
      alert('Please select an action');
      return;
    }

    if (['lock', 'unlock', 'pause', 'resume', 'cancel'].includes(bulkAction) && !bulkActionReason.trim()) {
      alert('Please provide a reason for this action');
      return;
    }

    bulkActionMutation.mutate({
      caseIds: Array.from(selectedCases),
      action: bulkAction,
      reason: bulkActionReason || undefined,
      data: bulkActionData,
    });
  };

  const columns = [
    {
      key: 'select',
      header: (
        <button onClick={toggleSelectAll} className="flex items-center">
          {selectedCases.size === data?.cases.length && data?.cases.length > 0 ? (
            <CheckSquare className="h-4 w-4 text-primary" />
          ) : (
            <Square className="h-4 w-4 text-gray-400" />
          )}
        </button>
      ),
      render: (case_: Case) => (
        <button onClick={() => toggleSelectCase(case_.id)} className="flex items-center">
          {selectedCases.has(case_.id) ? (
            <CheckSquare className="h-4 w-4 text-primary" />
          ) : (
            <Square className="h-4 w-4 text-gray-400" />
          )}
        </button>
      ),
    },
    {
      key: 'id',
      header: 'Case ID',
      render: (case_: Case) => (
        <span className="font-mono text-sm">#{case_.id.slice(0, 8)}</span>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      render: (case_: Case) => case_.patient?.name || 'N/A',
    },
    {
      key: 'hospital',
      header: 'Hospital',
      render: (case_: Case) => case_.hospital?.name || 'N/A',
    },
    {
      key: 'status',
      header: 'Status',
      render: (case_: Case) => (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
          {case_.status}
        </span>
      ),
    },
    {
      key: 'stage',
      header: 'Stage',
      render: (case_: Case) => (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
          {case_.stage}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (case_: Case) => format(new Date(case_.createdAt), 'MMM dd, yyyy'),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (case_: Case) => (
        <button
          onClick={() => router.push(`/cases/${case_.id}`)}
          className="text-primary hover:text-primary-dark"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cases</h1>
          <p className="mt-1 text-sm text-gray-600">Manage and track all patient cases</p>
        </div>
        <TableSkeleton rows={10} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cases</h1>
          <p className="mt-1 text-sm text-gray-600">Manage and track all patient cases</p>
        </div>
        <ErrorDisplay
          error={error instanceof Error ? error : new Error(String(error))}
          onRetry={() => refetch()}
          title="Failed to load cases"
        />
      </div>
    );
  }

  const handleExport = (format: 'csv' | 'json') => {
    if (!data?.cases || data.cases.length === 0) {
      alert('No data to export');
      return;
    }

    const exportColumns = [
      { key: 'id', header: 'Case ID' },
      { key: 'treatmentType', header: 'Treatment Type' },
      { key: 'status', header: 'Status' },
      { key: 'stage', header: 'Stage' },
      { key: 'patient', header: 'Patient' },
      { key: 'hospital', header: 'Hospital' },
      { key: 'createdAt', header: 'Created At' },
    ];

    if (format === 'csv') {
      exportToCSV(
        data.cases.map((c) => ({
          id: c.id,
          treatmentType: c.treatmentType || 'N/A',
          status: c.status,
          stage: c.stage,
          patient: c.patient?.name || c.patient?.email || 'N/A',
          hospital: c.hospital?.name || 'N/A',
          createdAt: format(new Date(c.createdAt), 'yyyy-MM-dd'),
        })),
        'cases',
        exportColumns
      );
    } else {
      exportToJSON(data.cases, 'cases');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cases</h1>
          <p className="mt-1 text-sm text-gray-600">Manage and track all cases</p>
        </div>
        <div className="relative">
          <button
            onClick={() => {
              const menu = document.getElementById('export-menu-cases');
              if (menu) {
                menu.classList.toggle('hidden');
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <div
            id="export-menu-cases"
            className="hidden absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
          >
            <div className="py-1">
              <button
                onClick={() => {
                  handleExport('csv');
                  const menu = document.getElementById('export-menu-cases');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as CSV
              </button>
              <button
                onClick={() => {
                  handleExport('json');
                  const menu = document.getElementById('export-menu-cases');
                  if (menu) menu.classList.add('hidden');
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Export as JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Actions Toolbar */}
      {selectedCases.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-blue-900">
              {selectedCases.size} case{selectedCases.size !== 1 ? 's' : ''} selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMergeModal(true)}
                disabled={selectedCases.size < 2}
                className="px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <GitMerge className="h-4 w-4" />
                Merge Cases
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowBulkActionModal(true)}
                  className="px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 flex items-center gap-2"
                >
                  <MoreVertical className="h-4 w-4" />
                  Bulk Actions
                </button>
              </div>
              <button
                onClick={() => setSelectedCases(new Set())}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}

      <DataTable
        data={data?.cases || []}
        columns={columns}
        searchable
        searchPlaceholder="Search cases by ID, patient, or hospital..."
        onSearch={setSearch}
        pagination={
          data
            ? {
                page: data.page,
                pageSize: data.pageSize,
                total: data.total,
                onPageChange: setPage,
              }
            : undefined
        }
        filters={
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="CLOSED">Closed</option>
            </select>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Stages</option>
              <option value="NEW">New</option>
              <option value="REVIEW">Review</option>
              <option value="QUOTE_SHARED">Quote Shared</option>
              <option value="TREATMENT">Treatment</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm hover:bg-gray-50 transition"
            >
              <Filter className="h-4 w-4" />
              More Filters
            </button>
          </div>
        }
      />

      {/* Advanced Filters Panel */}
      {showAdvancedFilters && (
        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Advanced Filters</h3>
            <button
              onClick={() => setShowAdvancedFilters(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="From"
                />
                <input
                  type="date"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="To"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Treatment Type</label>
              <input
                type="text"
                placeholder="Filter by treatment type"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hospital</label>
              <input
                type="text"
                placeholder="Filter by hospital"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={() => {
                setStatusFilter('');
                setStageFilter('');
                setShowAdvancedFilters(false);
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              Clear All
            </button>
            <button
              onClick={() => setShowAdvancedFilters(false)}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Merge Cases Modal */}
      {showMergeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <GitMerge className="h-5 w-5" />
                Merge Cases
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Select a target case to merge {selectedCases.size - 1} source case{selectedCases.size - 1 !== 1 ? 's' : ''} into.
              </p>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Case (to merge into)
                </label>
                <select
                  value={mergeTarget}
                  onChange={(e) => setMergeTarget(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select target case...</option>
                  {Array.from(selectedCases).map(caseId => {
                    const case_ = data?.cases.find(c => c.id === caseId);
                    return case_ ? (
                      <option key={caseId} value={caseId}>
                        #{case_.id.slice(0, 8)} - {case_.patient?.name || 'N/A'}
                      </option>
                    ) : null;
                  })}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Merge <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={mergeReason}
                  onChange={(e) => setMergeReason(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Explain why these cases should be merged..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowMergeModal(false);
                    setMergeTarget('');
                    setMergeReason('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleMerge}
                  disabled={!mergeTarget || !mergeReason.trim() || mergeMutation.isPending}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {mergeMutation.isPending ? 'Merging...' : 'Merge Cases'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action Modal */}
      {showBulkActionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Bulk Action</h2>
              <p className="text-sm text-gray-600 mb-4">
                Apply an action to {selectedCases.size} selected case{selectedCases.size !== 1 ? 's' : ''}.
              </p>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Action <span className="text-red-500">*</span>
                </label>
                <select
                  value={bulkAction || ''}
                  onChange={(e) => setBulkAction(e.target.value as any)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select action...</option>
                  <option value="assign">Assign Case Manager</option>
                  <option value="status">Change Status</option>
                  <option value="lock">Lock Cases</option>
                  <option value="unlock">Unlock Cases</option>
                  <option value="pause">Pause Cases</option>
                  <option value="resume">Resume Cases</option>
                  <option value="cancel">Cancel Cases</option>
                </select>
              </div>

              {bulkAction === 'assign' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Case Manager ID
                  </label>
                  <input
                    type="text"
                    value={bulkActionData.caseManagerId || ''}
                    onChange={(e) => setBulkActionData({ ...bulkActionData, caseManagerId: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Enter case manager ID..."
                  />
                </div>
              )}

              {bulkAction === 'status' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Status
                  </label>
                  <select
                    value={bulkActionData.status || ''}
                    onChange={(e) => setBulkActionData({ ...bulkActionData, status: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Select status...</option>
                    <option value="NEW">New</option>
                    <option value="REVIEW">Review</option>
                    <option value="QUOTE_SHARED">Quote Shared</option>
                    <option value="TREATMENT">Treatment</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CLOSED">Closed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              )}

              {['lock', 'unlock', 'pause', 'resume', 'cancel'].includes(bulkAction || '') && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={bulkActionReason}
                    onChange={(e) => setBulkActionReason(e.target.value)}
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Explain the reason for this action..."
                  />
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowBulkActionModal(false);
                    setBulkAction(null);
                    setBulkActionReason('');
                    setBulkActionData({});
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkAction}
                  disabled={!bulkAction || bulkActionMutation.isPending}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bulkActionMutation.isPending ? 'Processing...' : 'Apply Action'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
