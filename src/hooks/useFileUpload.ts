import { useState, useCallback, useRef } from 'react';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadState {
  isUploading: boolean;
  progress: UploadProgress | null;
  error: string | null;
  uploadedUrl: string | null;
}

export interface UseFileUploadOptions {
  endpoint: string;
  onSuccess?: (url: string, response: any) => void;
  onError?: (error: string) => void;
  onProgress?: (progress: UploadProgress) => void;
  additionalData?: Record<string, string | number | boolean>;
  timeout?: number;
}

export interface UseFileUploadReturn {
  uploadState: UploadState;
  uploadFile: (file: File, additionalFormData?: Record<string, string | number | boolean>) => Promise<string | null>;
  uploadFileWithXHR: (file: File, additionalFormData?: Record<string, string | number | boolean>) => Promise<string | null>;
  reset: () => void;
  cancel: () => void;
}

/**
 * Custom hook for file uploads with progress tracking
 * Supports both fetch API (with manual progress simulation) and XMLHttpRequest (with real progress)
 */
export function useFileUpload(options: UseFileUploadOptions): UseFileUploadReturn {
  const {
    endpoint,
    onSuccess,
    onError,
    onProgress,
    additionalData = {},
    timeout = 300000, // 5 minutes default
  } = options;

  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: null,
    error: null,
    uploadedUrl: null,
  });

  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    setUploadState({
      isUploading: false,
      progress: null,
      error: null,
      uploadedUrl: null,
    });
    if (xhrRef.current) {
      xhrRef.current.abort();
      xhrRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    if (xhrRef.current) {
      xhrRef.current.abort();
      xhrRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setUploadState((prev) => ({
      ...prev,
      isUploading: false,
      error: 'Upload cancelled',
    }));
  }, []);

  /**
   * Upload using XMLHttpRequest (recommended for progress tracking)
   */
  const uploadFileWithXHR = useCallback(
    async (
      file: File,
      additionalFormData?: Record<string, string | number | boolean>
    ): Promise<string | null> => {
      return new Promise((resolve, reject) => {
        reset();

        const formData = new FormData();
        formData.append('file', file);

        // Add additional data
        Object.entries({ ...additionalData, ...additionalFormData }).forEach(([key, value]) => {
          formData.append(key, String(value));
        });

        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;

        setUploadState({
          isUploading: true,
          progress: { loaded: 0, total: file.size, percentage: 0 },
          error: null,
          uploadedUrl: null,
        });

        // Progress tracking
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress: UploadProgress = {
              loaded: e.loaded,
              total: e.total,
              percentage: Math.round((e.loaded / e.total) * 100),
            };
            setUploadState((prev) => ({
              ...prev,
              progress,
            }));
            onProgress?.(progress);
          }
        });

        // Handle completion
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              if (response.success || response.url) {
                const url = response.url || response.data?.url || '';
                setUploadState({
                  isUploading: false,
                  progress: { loaded: file.size, total: file.size, percentage: 100 },
                  error: null,
                  uploadedUrl: url,
                });
                onSuccess?.(url, response);
                resolve(url);
              } else {
                throw new Error(response.error || 'Upload failed');
              }
            } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'Failed to parse response';
              setUploadState((prev) => ({
                ...prev,
                isUploading: false,
                error: errorMessage,
              }));
              onError?.(errorMessage);
              reject(new Error(errorMessage));
            }
          } else {
            try {
              const response = JSON.parse(xhr.responseText);
              const errorMessage = response.error || `Upload failed with status ${xhr.status}`;
              setUploadState((prev) => ({
                ...prev,
                isUploading: false,
                error: errorMessage,
              }));
              onError?.(errorMessage);
              reject(new Error(errorMessage));
            } catch {
              const errorMessage = `Upload failed with status ${xhr.status}`;
              setUploadState((prev) => ({
                ...prev,
                isUploading: false,
                error: errorMessage,
              }));
              onError?.(errorMessage);
              reject(new Error(errorMessage));
            }
          }
          xhrRef.current = null;
        });

        // Handle errors
        xhr.addEventListener('error', () => {
          const errorMessage = 'Network error occurred';
          setUploadState((prev) => ({
            ...prev,
            isUploading: false,
            error: errorMessage,
          }));
          onError?.(errorMessage);
          xhrRef.current = null;
          reject(new Error(errorMessage));
        });

        xhr.addEventListener('abort', () => {
          setUploadState((prev) => ({
            ...prev,
            isUploading: false,
            error: 'Upload was cancelled',
          }));
          xhrRef.current = null;
          reject(new Error('Upload cancelled'));
        });

        // Handle timeout
        xhr.timeout = timeout;
        xhr.addEventListener('timeout', () => {
          const errorMessage = 'Upload timed out';
          setUploadState((prev) => ({
            ...prev,
            isUploading: false,
            error: errorMessage,
          }));
          onError?.(errorMessage);
          xhrRef.current = null;
          reject(new Error(errorMessage));
        });

        // Start upload
        xhr.open('POST', endpoint);
        xhr.send(formData);
      });
    },
    [endpoint, additionalData, onSuccess, onError, onProgress, timeout, reset]
  );

  /**
   * Upload using fetch API (with simulated progress for large files)
   * Note: Fetch API doesn't support upload progress natively, so this uses a workaround
   */
  const uploadFile = useCallback(
    async (
      file: File,
      additionalFormData?: Record<string, string | number | boolean>
    ): Promise<string | null> => {
      reset();

      const formData = new FormData();
      formData.append('file', file);

      // Add additional data
      Object.entries({ ...additionalData, ...additionalFormData }).forEach(([key, value]) => {
        formData.append(key, String(value));
      });

      setUploadState({
        isUploading: true,
        progress: { loaded: 0, total: file.size, percentage: 0 },
        error: null,
        uploadedUrl: null,
      });

      // Simulate progress for fetch (since fetch doesn't support upload progress)
      // This is a workaround - for real progress, use uploadFileWithXHR
      const progressInterval = setInterval(() => {
        setUploadState((prev) => {
          if (prev.progress && prev.progress.percentage < 90) {
            // Simulate progress up to 90%, then wait for actual completion
            const newProgress: UploadProgress = {
              ...prev.progress,
              percentage: Math.min(prev.progress.percentage + 5, 90),
              loaded: Math.min((prev.progress.loaded / prev.progress.total) * file.size * 1.1, file.size * 0.9),
            };
            onProgress?.(newProgress);
            return { ...prev, progress: newProgress };
          }
          return prev;
        });
      }, 200);

      try {
        const controller = new AbortController();
        abortControllerRef.current = controller;

        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });

        clearInterval(progressInterval);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Upload failed with status ${response.status}`);
        }

        const data = await response.json();
        const url = data.url || data.data?.url || '';

        setUploadState({
          isUploading: false,
          progress: { loaded: file.size, total: file.size, percentage: 100 },
          error: null,
          uploadedUrl: url,
        });

        onProgress?.({ loaded: file.size, total: file.size, percentage: 100 });
        onSuccess?.(url, data);
        abortControllerRef.current = null;

        return url;
      } catch (error: any) {
        clearInterval(progressInterval);
        const errorMessage = error.name === 'AbortError' ? 'Upload cancelled' : (error.message || 'Upload failed');
        setUploadState((prev) => ({
          ...prev,
          isUploading: false,
          error: errorMessage,
        }));
        onError?.(errorMessage);
        abortControllerRef.current = null;
        return null;
      }
    },
    [endpoint, additionalData, onSuccess, onError, onProgress, reset]
  );

  return {
    uploadState,
    uploadFile,
    uploadFileWithXHR,
    reset,
    cancel,
  };
}
