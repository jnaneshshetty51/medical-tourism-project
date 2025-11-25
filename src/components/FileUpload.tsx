'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { Upload, X, File, CheckCircle, AlertCircle } from 'lucide-react';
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
}

interface UploadingFile {
    file: File;
    progress: number;
    status: 'uploading' | 'success' | 'error';
    url?: string;
    error?: string;
}

export default function FileUpload({
    onUploadComplete,
    bucket = 'documents',
    accept,
    maxSize = 10,
    multiple = false,
}: FileUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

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
                alert(`File ${file.name} exceeds maximum size of ${maxSize}MB`);
                return false;
            }
            return true;
        });

        // Initialize uploading state
        const newUploadingFiles: UploadingFile[] = validFiles.map((file) => ({
            file,
            progress: 0,
            status: 'uploading',
        }));

        setUploadingFiles((prev) => [...prev, ...newUploadingFiles]);

        // Upload each file
        for (let i = 0; i < validFiles.length; i++) {
            await uploadFile(validFiles[i], uploadingFiles.length + i);
        }
    };

    const uploadFile = async (file: File, index: number) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('bucket', bucket);

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setUploadingFiles((prev) =>
                    prev.map((f, i) =>
                        i === index
                            ? { ...f, status: 'success', url: data.url, progress: 100 }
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
            } else {
                throw new Error(data.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            setUploadingFiles((prev) =>
                prev.map((f, i) =>
                    i === index
                        ? {
                            ...f,
                            status: 'error',
                            error: error instanceof Error ? error.message : 'Upload failed',
                        }
                        : f
                )
            );
        }
    };

    const removeFile = (index: number) => {
        setUploadingFiles((prev) => prev.filter((_, i) => i !== index));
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
                    {uploadingFiles.map((uploadingFile, index) => (
                        <div key={index} className={styles.fileItem}>
                            <div className={styles.fileInfo}>
                                <File size={20} className={styles.fileIcon} />
                                <div className={styles.fileDetails}>
                                    <span className={styles.fileName}>
                                        {uploadingFile.file.name}
                                    </span>
                                    <span className={styles.fileSize}>
                                        {(uploadingFile.file.size / 1024 / 1024).toFixed(2)} MB
                                    </span>
                                </div>
                            </div>

                            <div className={styles.fileStatus}>
                                {uploadingFile.status === 'uploading' && (
                                    <div className={styles.progress}>
                                        <div
                                            className={styles.progressBar}
                                            style={{ width: `${uploadingFile.progress}%` }}
                                        />
                                    </div>
                                )}
                                {uploadingFile.status === 'success' && (
                                    <CheckCircle size={20} className={styles.successIcon} />
                                )}
                                {uploadingFile.status === 'error' && (
                                    <AlertCircle size={20} className={styles.errorIcon} />
                                )}
                                <button
                                    type="button"
                                    onClick={() => removeFile(index)}
                                    className={styles.removeButton}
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
