'use client';

import { useState, useRef, ChangeEvent } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import styles from './ImageUpload.module.css';

interface ImageUploadProps {
    onUploadComplete: (url: string) => void;
    currentImage?: string;
    bucket?: 'images' | 'avatars';
    maxSize?: number; // in MB
}

export default function ImageUpload({
    onUploadComplete,
    currentImage,
    bucket = 'images',
    maxSize = 5,
}: ImageUploadProps) {
    const [preview, setPreview] = useState<string | null>(currentImage || null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setError('Please select an image file');
            return;
        }

        // Validate file size
        const maxSizeBytes = maxSize * 1024 * 1024;
        if (file.size > maxSizeBytes) {
            setError(`Image size must be less than ${maxSize}MB`);
            return;
        }

        setError(null);

        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);

        // Upload file
        await uploadImage(file);
    };

    const uploadImage = async (file: File) => {
        setUploading(true);
        setError(null);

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
                onUploadComplete(data.url);
            } else {
                throw new Error(data.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            setError(error instanceof Error ? error.message : 'Upload failed');
            setPreview(currentImage || null);
        } finally {
            setUploading(false);
        }
    };

    const removeImage = () => {
        setPreview(null);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className={styles.container}>
            {preview ? (
                <div className={styles.previewContainer}>
                    <img src={preview} alt="Preview" className={styles.preview} />
                    <div className={styles.previewOverlay}>
                        <button
                            type="button"
                            onClick={openFilePicker}
                            className={styles.changeButton}
                            disabled={uploading}
                        >
                            Change Image
                        </button>
                        <button
                            type="button"
                            onClick={removeImage}
                            className={styles.removeButton}
                            disabled={uploading}
                        >
                            <X size={20} />
                        </button>
                    </div>
                    {uploading && (
                        <div className={styles.uploadingOverlay}>
                            <div className={styles.spinner} />
                            <span>Uploading...</span>
                        </div>
                    )}
                </div>
            ) : (
                <div className={styles.uploadArea} onClick={openFilePicker}>
                    <ImageIcon size={48} className={styles.uploadIcon} />
                    <p className={styles.uploadText}>Click to upload image</p>
                    <p className={styles.uploadHint}>Max size: {maxSize}MB</p>
                </div>
            )}

            {error && <p className={styles.error}>{error}</p>}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
            />
        </div>
    );
}
