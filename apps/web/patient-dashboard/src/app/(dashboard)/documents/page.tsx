'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsService } from '@/lib/api/documents';
import { casesService } from '@/lib/api/cases';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { FileText, Clock, CheckCircle, XCircle, Upload, X, File, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function DocumentsPage() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({ caseId: '', category: 'GENERAL', file: null as File | null });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-documents'],
    queryFn: () => documentsService.getAll(),
    retry: 2,
  });

  // Fetch cases for dropdown
  const { data: casesData } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
    enabled: showUploadModal,
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: { caseId: string; category: string; file: File }) => {
      return documentsService.upload(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-documents'] });
      setShowUploadModal(false);
      setUploadData({ caseId: '', category: 'GENERAL', file: null });
      setSuccessMessage('Document uploaded successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadData({ ...uploadData, file });
    }
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadData.caseId || !uploadData.file) {
      return;
    }

    uploadMutation.mutate({
      caseId: uploadData.caseId,
      category: uploadData.category,
      file: uploadData.file,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Document Requests</h1>
          <TableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Document Requests</h1>
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load documents"
          />
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED':
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <CheckCircle className="h-4 w-4" />;
      case 'REJECTED':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Document Requests</h1>
              <p className="mt-1 text-sm text-gray-600">View and manage your document requests</p>
            </div>
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Upload className="h-4 w-4" />
              Upload Document
            </button>
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <p className="text-sm text-green-800">{successMessage}</p>
          </div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Upload Document</h2>
                  <button
                    onClick={() => {
                      setShowUploadModal(false);
                      setUploadData({ caseId: '', category: 'GENERAL', file: null });
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <form onSubmit={handleUpload} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Case
                    </label>
                    <select
                      value={uploadData.caseId}
                      onChange={(e) => setUploadData({ ...uploadData, caseId: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a case</option>
                      {casesData?.cases?.map((caseItem) => (
                        <option key={caseItem.id} value={caseItem.id}>
                          {caseItem.treatmentType || 'Case'} - {caseItem.id.slice(0, 8)}...
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={uploadData.category}
                      onChange={(e) => setUploadData({ ...uploadData, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="GENERAL">General</option>
                      <option value="MEDICAL_REPORT">Medical Report</option>
                      <option value="TREATMENT_PLAN">Treatment Plan</option>
                      <option value="PASSPORT">Passport</option>
                      <option value="VISA">Visa</option>
                      <option value="INSURANCE">Insurance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      File (PDF, JPG, PNG - Max 10MB)
                    </label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                      <div className="space-y-1 text-center">
                        <File className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                            <span>Select a file</span>
                            <input
                              type="file"
                              className="sr-only"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={handleFileSelect}
                              required
                            />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        {uploadData.file && (
                          <p className="text-xs text-gray-500 mt-2">{uploadData.file.name}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  {uploadMutation.error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                      <XCircle className="h-5 w-5 text-red-600" />
                      <p className="text-sm text-red-800">
                        {uploadMutation.error instanceof Error ? uploadMutation.error.message : 'Upload failed'}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUploadModal(false);
                        setUploadData({ caseId: '', category: 'GENERAL', file: null });
                      }}
                      className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={uploadMutation.isPending || !uploadData.caseId || !uploadData.file}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Upload className="h-4 w-4" />
                      {uploadMutation.isPending ? 'Uploading...' : 'Upload'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {data?.documentRequests && data.documentRequests.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {data.documentRequests.map((doc) => (
                <div key={doc.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="bg-blue-50 p-2 rounded-lg">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {doc.documentType}
                          </h3>
                          {doc.description && (
                            <p className="text-gray-600 text-sm mt-1">{doc.description}</p>
                          )}
                        </div>
                        <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${getStatusColor(doc.status)}`}>
                          {getStatusIcon(doc.status)}
                          {doc.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 text-sm">
                        <div>
                          <p className="text-gray-500">Requested</p>
                          <p className="font-medium text-gray-900">
                            {format(new Date(doc.requestedAt), 'MMM dd, yyyy')}
                          </p>
                        </div>
                        {doc.dueDate && (
                          <div>
                            <p className="text-gray-500">Due Date</p>
                            <p className="font-medium text-gray-900">
                              {format(new Date(doc.dueDate), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        )}
                        <div>
                          <p className="text-gray-500">Case ID</p>
                          <p className="font-medium text-gray-900 font-mono text-xs">
                            {doc.caseId.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                      {doc.status === 'PENDING' && (
                        <div className="mt-4">
                          <button
                            onClick={() => {
                              setUploadData({ ...uploadData, caseId: doc.caseId });
                              setShowUploadModal(true);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                          >
                            <Upload className="h-4 w-4" />
                            Upload Document
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No document requests</p>
              <p className="text-sm text-gray-500 mt-2">You have no pending document requests</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
