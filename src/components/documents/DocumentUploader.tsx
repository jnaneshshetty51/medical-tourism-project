'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File } from 'lucide-react';

interface DocumentUploaderProps {
    caseId: string;
    onUploadComplete: () => void;
    disabled?: boolean;
}

export function DocumentUploader({ caseId, onUploadComplete, disabled = false }: DocumentUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const [category, setCategory] = useState('MEDICAL_REPORT');
    const [error, setError] = useState<string | null>(null);
    const [queuedFiles, setQueuedFiles] = useState<File[]>([]);

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (!caseId) {
            setError('Select a case before uploading files.');
            return;
        }
        setUploading(true);
        setError(null);
        setQueuedFiles(acceptedFiles);
        try {
            for (const file of acceptedFiles) {
                const uploadFormData = new FormData();
                uploadFormData.append('file', file);
                uploadFormData.append('bucket', 'documents');

                const uploadRes = await fetch('/api/upload', {
                    method: 'POST',
                    body: uploadFormData,
                });

                const uploadPayload = await uploadRes.json();
                if (!uploadRes.ok || !uploadPayload.success) {
                    throw new Error(uploadPayload.error || 'Upload failed');
                }

                const saveRes = await fetch(`/api/patient/cases/${caseId}/documents`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: file.name,
                        url: uploadPayload.url,
                        type: file.type,
                        size: file.size,
                        category,
                    }),
                });

                if (!saveRes.ok) {
                    const payload = await saveRes.json().catch(() => ({}));
                    throw new Error(payload.error || 'Failed to save document');
                }
            }
            onUploadComplete();
            setQueuedFiles([]);
        } catch (error) {
            console.error('Upload failed', error);
            setError(error instanceof Error ? error.message : 'Upload failed');
        } finally {
            setUploading(false);
        }
    }, [caseId, category, onUploadComplete]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: true,
        disabled: uploading || disabled,
    });

    return (
        <div className="space-y-4">
            <div className="flex gap-4">
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light sm:text-sm"
                    disabled={uploading || disabled}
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
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <input {...getInputProps()} />
                {uploading ? (
                    <p className="text-gray-500">Uploading...</p>
                ) : (
                    <div className="space-y-2">
                        <Upload className="mx-auto h-10 w-10 text-gray-400" />
                        <p className="text-gray-600">Drag & drop files here, or click to select</p>
                        <p className="text-xs text-gray-400">PDF, JPG, PNG up to 10MB</p>
                    </div>
                )}
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            {queuedFiles.length > 0 && (
                <div className="rounded-md border border-gray-200 p-3 bg-gray-50">
                    <p className="text-sm font-medium text-gray-700 mb-2">Queued files</p>
                    <ul className="space-y-1 text-sm text-gray-600">
                        {queuedFiles.map((file) => (
                            <li key={file.name} className="flex items-center gap-2">
                                <File className="w-4 h-4 text-gray-400" />
                                {file.name} ({(file.size / (1024 * 1024)).toFixed(1)} MB)
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
