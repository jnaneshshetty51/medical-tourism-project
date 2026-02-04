'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useFileUpload } from '@/hooks/useFileUpload';

interface DocumentUploaderProps {
    caseId: string;
    onUploadComplete: () => void;
    disabled?: boolean;
}

interface UploadingFile {
    file: File;
    progress: number;
    status: 'uploading' | 'success' | 'error';
    error?: string;
    url?: string;
}

export function DocumentUploader({ caseId, onUploadComplete, disabled = false }: DocumentUploaderProps) {
    const [category, setCategory] = useState('MEDICAL_REPORT');
    const [uploadingFiles, setUploadingFiles] = useState<Map<string, UploadingFile>>(new Map());
    const [error, setError] = useState<string | null>(null);

    const { uploadFileWithXHR } = useFileUpload({
        endpoint: '/api/upload',
        onProgress: (progress) => {
            // Progress is handled per-file in uploadSingleFile
        },
    });

    const uploadSingleFile = useCallback(
        async (file: File) => {
            const fileId = `${file.name}-${Date.now()}`;
            
            // Initialize file in uploading state
            setUploadingFiles((prev) => {
                const newMap = new Map(prev);
                newMap.set(fileId, {
                    file,
                    progress: 0,
                    status: 'uploading',
                });
                return newMap;
            });

            try {
                // Upload file with progress tracking
                const uploadUrl = await uploadFileWithXHR(file, { bucket: 'documents' });

                if (!uploadUrl) {
                    throw new Error('Upload failed - no URL returned');
                }

                // Update to success state
                setUploadingFiles((prev) => {
                    const newMap = new Map(prev);
                    const existing = newMap.get(fileId);
                    if (existing) {
                        newMap.set(fileId, {
                            ...existing,
                            progress: 100,
                            status: 'success',
                            url: uploadUrl,
                        });
                    }
                    return newMap;
                });

                // Save document metadata to backend
                const saveRes = await fetch(`/api/patient/cases/${caseId}/documents`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: file.name,
                        url: uploadUrl,
                        type: file.type,
                        size: file.size,
                        category,
                    }),
                });

                if (!saveRes.ok) {
                    const payload = await saveRes.json().catch(() => ({}));
                    throw new Error(payload.error || 'Failed to save document');
                }

                // Remove from uploading files after a short delay
                setTimeout(() => {
                    setUploadingFiles((prev) => {
                        const newMap = new Map(prev);
                        newMap.delete(fileId);
                        return newMap;
                    });
                }, 2000);

                return true;
            } catch (error) {
                console.error('Upload failed', error);
                const errorMessage = error instanceof Error ? error.message : 'Upload failed';
                
                // Update to error state
                setUploadingFiles((prev) => {
                    const newMap = new Map(prev);
                    const existing = newMap.get(fileId);
                    if (existing) {
                        newMap.set(fileId, {
                            ...existing,
                            status: 'error',
                            error: errorMessage,
                        });
                    }
                    return newMap;
                });
                
                setError(errorMessage);
                return false;
            }
        },
        [caseId, category, uploadFileWithXHR]
    );

    const onDrop = useCallback(
        async (acceptedFiles: File[]) => {
            if (!caseId) {
                setError('Select a case before uploading files.');
                return;
            }
            setError(null);

            // Upload files sequentially to avoid overwhelming the server
            for (const file of acceptedFiles) {
                await uploadSingleFile(file);
            }

            // Call completion callback after all files are processed
            const allComplete = Array.from(uploadingFiles.values()).every(
                (f) => f.status === 'success' || f.status === 'error'
            );
            if (allComplete) {
                onUploadComplete();
            }
        },
        [caseId, uploadSingleFile, uploadingFiles, onUploadComplete]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: true,
        disabled: disabled || Array.from(uploadingFiles.values()).some((f) => f.status === 'uploading'),
    });

    const removeFile = (fileId: string) => {
        setUploadingFiles((prev) => {
            const newMap = new Map(prev);
            newMap.delete(fileId);
            return newMap;
        });
    };

    const uploadingFilesArray = Array.from(uploadingFiles.values());
    const isUploading = uploadingFilesArray.some((f) => f.status === 'uploading');

    return (
        <div className="space-y-4">
            <div className="flex gap-4">
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light sm:text-sm"
                    disabled={isUploading || disabled}
                >
                    <option value="MEDICAL_REPORT">Medical Report</option>
                    <option value="LAB_REPORT">Lab Report</option>
                    <option value="PRESCRIPTION">Prescription</option>
                    <option value="IMAGING">Imaging</option>
                    <option value="ID_PROOF">ID / Travel Document</option>
                    <option value="INSURANCE">Insurance</option>
                    <option value="OTHER">Other</option>
                </select>
            </div>
            <p className="text-[11px] text-gray-500 italic">
                Note: Uploading a file with an existing name or in a critical category will automatically create a new version.
            </p>

            <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary-light bg-primary/10' : 'border-gray-300 hover:border-gray-400'}
          ${disabled || isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <input {...getInputProps()} />
                {isUploading ? (
                    <p className="text-gray-500">Uploading files...</p>
                ) : (
                    <div className="space-y-2">
                        <Upload className="mx-auto h-10 w-10 text-gray-400" />
                        <p className="text-gray-600">Drag & drop files here, or click to select</p>
                        <p className="text-xs text-gray-400">PDF, JPG, PNG up to 10MB</p>
                    </div>
                )}
            </div>

            {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-600">{error}</p>
                </div>
            )}

            {uploadingFilesArray.length > 0 && (
                <div className="rounded-md border border-gray-200 p-4 bg-gray-50 space-y-3">
                    <p className="text-sm font-medium text-gray-700">Upload Status</p>
                    <div className="space-y-2">
                        {uploadingFilesArray.map((uploadingFile, index) => {
                            const fileId = `${uploadingFile.file.name}-${index}`;
                            return (
                                <div
                                    key={fileId}
                                    className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200"
                                >
                                    <File className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {uploadingFile.file.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {(uploadingFile.file.size / (1024 * 1024)).toFixed(1)} MB
                                        </p>
                                        {uploadingFile.status === 'uploading' && (
                                            <div className="mt-2">
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                        style={{ width: `${uploadingFile.progress}%` }}
                                                    />
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1">
                                                    {uploadingFile.progress}% uploaded
                                                </p>
                                            </div>
                                        )}
                                        {uploadingFile.status === 'error' && uploadingFile.error && (
                                            <p className="text-xs text-red-600 mt-1">{uploadingFile.error}</p>
                                        )}
                                        {uploadingFile.status === 'success' && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                                <p className="text-xs text-green-600">Uploaded successfully</p>
                                            </div>
                                        )}
                                    </div>
                                    {(uploadingFile.status === 'success' || uploadingFile.status === 'error') && (
                                        <button
                                            type="button"
                                            onClick={() => removeFile(fileId)}
                                            className="p-1 text-gray-400 hover:text-gray-600 transition"
                                            title="Remove"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
