'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { Upload, X, File, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import styles from './FileUpload.module.css';

export interface UploadedFileMeta {
    url: string;
    fileName: string;
    mimeType: string;
    size: number;
    originalName: string;
}

interface FileUploadProps {
    onUploadComplete: (file: UploadedFileMeta) => void;
    bucket?: 'documents' | 'images' | 'avatars';
    accept?: string;
    maxSize?: number; // in MB
    multiple?: boolean;
    maxRetries?: number; // Maximum number of retry attempts
}

interface UploadingFile {
    id: string; // Unique ID for tracking
    file: File;
    progress: number;
    status: 'uploading' | 'success' | 'error' | 'retrying';
    url?: string;
    error?: string;
    retryCount: number;
    xhr?: XMLHttpRequest;
}

export default function FileUpload({
    onUploadComplete,
    bucket = 'documents',
    accept,
    maxSize = 10,
    multiple = false,
    maxRetries = 3,
}: FileUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const fileIdCounter = useRef(0);

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);

        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    };

    const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files ? Array.from(e.target.files) : [];
        handleFiles(files);
    };

    const handleFiles = async (files: File[]) => {
        const filesToUpload = multiple ? files : [files[0]];

        // Validate file sizes
        const maxSizeBytes = maxSize * 1024 * 1024;
        const validFiles = filesToUpload.filter((file) => {
            if (file.size > maxSizeBytes) {
                // Show error in UI instead of alert
                const fileId = `file-${fileIdCounter.current++}`;
                setUploadingFiles((prev) => [
                    ...prev,
                    {
                        id: fileId,
                        file,
                        progress: 0,
                        status: 'error',
                        error: `File exceeds maximum size of ${maxSize}MB`,
                        retryCount: 0,
                    },
                ]);
                return false;
            }
            return true;
        });

        // Initialize uploading state
        const newUploadingFiles: UploadingFile[] = validFiles.map((file) => ({
            id: `file-${fileIdCounter.current++}`,
            file,
            progress: 0,
            status: 'uploading',
            retryCount: 0,
        }));

        setUploadingFiles((prev) => [...prev, ...newUploadingFiles]);

        // Upload each file in parallel (but track individually)
        validFiles.forEach((file, index) => {
            const fileId = newUploadingFiles[index].id;
            uploadFile(file, fileId);
        });
    };

    const uploadFile = async (file: File, fileId: string, retryCount: number = 0) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('bucket', bucket);

        return new Promise<void>((resolve, reject) => {
            const xhr = new XMLHttpRequest();

            // Update progress
            xhr.upload.addEventListener('progress', (e) => {
                if (e.lengthComputable) {
                    const progress = Math.round((e.loaded / e.total) * 100);
                    setUploadingFiles((prev) =>
                        prev.map((f) =>
                            f.id === fileId
                                ? { ...f, progress, status: retryCount > 0 ? 'retrying' : 'uploading' }
                                : f
                        )
                    );
                }
            });

            // Handle completion
            xhr.addEventListener('load', () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const data = JSON.parse(xhr.responseText);
                        if (data.success) {
                            setUploadingFiles((prev) =>
                                prev.map((f) =>
                                    f.id === fileId
                                        ? { ...f, status: 'success', url: data.url, progress: 100, xhr: undefined }
                                        : f
                                )
                            );
                            onUploadComplete({
                                url: data.url,
                                fileName: data.fileName,
                                mimeType: file.type,
                                size: file.size,
                                originalName: file.name,
                            });
                            resolve();
                        } else {
                            throw new Error(data.error || 'Upload failed');
                        }
                    } catch (error) {
                        handleUploadError(file, fileId, retryCount, error instanceof Error ? error.message : 'Failed to parse response');
                        reject(error);
                    }
                } else {
                    try {
                        const data = JSON.parse(xhr.responseText);
                        handleUploadError(file, fileId, retryCount, data.error || `Upload failed with status ${xhr.status}`);
                    } catch {
                        handleUploadError(file, fileId, retryCount, `Upload failed with status ${xhr.status}`);
                    }
                    reject(new Error(`HTTP ${xhr.status}`));
                }
            });

            // Handle errors
            xhr.addEventListener('error', () => {
                handleUploadError(file, fileId, retryCount, 'Network error occurred');
                reject(new Error('Network error'));
            });

            xhr.addEventListener('abort', () => {
                handleUploadError(file, fileId, retryCount, 'Upload was cancelled');
                reject(new Error('Upload cancelled'));
            });

            // Handle timeout
            xhr.timeout = 300000; // 5 minutes
            xhr.addEventListener('timeout', () => {
                handleUploadError(file, fileId, retryCount, 'Upload timed out');
                reject(new Error('Upload timeout'));
            });

            // Start upload
            xhr.open('POST', '/api/upload');
            xhr.send(formData);

            // Store xhr reference for potential cancellation
            setUploadingFiles((prev) =>
                prev.map((f) => (f.id === fileId ? { ...f, xhr } : f))
            );
        });
    };

    const handleUploadError = (file: File, fileId: string, retryCount: number, errorMessage: string) => {
        if (retryCount < maxRetries) {
            // Auto-retry after a delay
            const delay = Math.min(1000 * Math.pow(2, retryCount), 10000); // Exponential backoff, max 10s
            setUploadingFiles((prev) =>
                prev.map((f) =>
                    f.id === fileId
                        ? {
                              ...f,
                              status: 'retrying',
                              error: `Retrying... (${retryCount + 1}/${maxRetries})`,
                              retryCount: retryCount + 1,
                              progress: 0,
                          }
                        : f
                )
            );

            setTimeout(() => {
                uploadFile(file, fileId, retryCount + 1).catch(() => {
                    // Final failure handled below
                });
            }, delay);
        } else {
            // Final failure
            setUploadingFiles((prev) =>
                prev.map((f) =>
                    f.id === fileId
                        ? {
                              ...f,
                              status: 'error',
                              error: errorMessage,
                              retryCount: retryCount + 1,
                              xhr: undefined,
                          }
                        : f
                )
            );
        }
    };

    const retryUpload = (fileId: string) => {
        const uploadingFile = uploadingFiles.find((f) => f.id === fileId);
        if (uploadingFile && uploadingFile.status === 'error') {
            uploadFile(uploadingFile.file, fileId, 0).catch(() => {
                // Error handled in handleUploadError
            });
        }
    };

    const removeFile = (fileId: string) => {
        const file = uploadingFiles.find((f) => f.id === fileId);
        // Cancel upload if in progress
        if (file?.xhr && (file.status === 'uploading' || file.status === 'retrying')) {
            file.xhr.abort();
        }
        setUploadingFiles((prev) => prev.filter((f) => f.id !== fileId));
    };

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className={styles.container}>
            <div
                className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={openFilePicker}
            >
                <Upload className={styles.uploadIcon} size={48} />
                <p className={styles.dropzoneText}>
                    Drag and drop files here, or click to select
                </p>
                <p className={styles.dropzoneHint}>
                    Maximum file size: {maxSize}MB
                </p>
                <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    accept={accept}
                    multiple={multiple}
                    style={{ display: 'none' }}
                />
            </div>

            {uploadingFiles.length > 0 && (
                <div className={styles.fileList}>
                    {uploadingFiles.map((uploadingFile) => (
                        <div
                            key={uploadingFile.id}
                            className={`${styles.fileItem} ${
                                uploadingFile.status === 'error' ? styles.fileItemError : ''
                            } ${uploadingFile.status === 'success' ? styles.fileItemSuccess : ''}`}
                        >
                            <div className={styles.fileInfo}>
                                <File size={20} className={styles.fileIcon} />
                                <div className={styles.fileDetails}>
                                    <span className={styles.fileName}>
                                        {uploadingFile.file.name}
                                    </span>
                                    <span className={styles.fileSize}>
                                        {(uploadingFile.file.size / 1024 / 1024).toFixed(2)} MB
                                    </span>
                                    {uploadingFile.error && (
                                        <span className={styles.errorMessage}>
                                            {uploadingFile.error}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className={styles.fileStatus}>
                                {(uploadingFile.status === 'uploading' || uploadingFile.status === 'retrying') && (
                                    <div className={styles.progressContainer}>
                                        <div className={styles.progress}>
                                            <div
                                                className={styles.progressBar}
                                                style={{ width: `${uploadingFile.progress}%` }}
                                            />
                                        </div>
                                        <span className={styles.progressText}>
                                            {uploadingFile.progress}%
                                        </span>
                                    </div>
                                )}
                                {uploadingFile.status === 'success' && (
                                    <div className={styles.successContainer}>
                                        <CheckCircle size={20} className={styles.successIcon} />
                                        <span className={styles.successText}>Uploaded</span>
                                    </div>
                                )}
                                {uploadingFile.status === 'error' && (
                                    <div className={styles.errorContainer}>
                                        <AlertCircle size={20} className={styles.errorIcon} />
                                        <button
                                            type="button"
                                            onClick={() => retryUpload(uploadingFile.id)}
                                            className={styles.retryButton}
                                            title="Retry upload"
                                        >
                                            <RefreshCw size={16} />
                                        </button>
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={() => removeFile(uploadingFile.id)}
                                    className={styles.removeButton}
                                    title="Remove file"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
