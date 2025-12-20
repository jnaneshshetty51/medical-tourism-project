/**
 * Autosave utility for form data persistence
 * Saves form data to localStorage and restores on page load
 */

import { useEffect, useRef } from 'react';

export interface AutosaveOptions {
    storageKey: string;
    debounceMs?: number;
    excludeFields?: string[];
    onSave?: (data: any) => void;
    onRestore?: (data: any) => void;
}

/**
 * Create an autosave hook for form data
 */
export function createAutosave<T extends Record<string, any>>(
    options: AutosaveOptions
) {
    const {
        storageKey,
        debounceMs = 1000,
        excludeFields = [],
        onSave,
        onRestore,
    } = options;

    let saveTimeout: NodeJS.Timeout | null = null;
    let lastSavedData: string | null = null;

    /**
     * Save form data to localStorage
     */
    const save = (data: T) => {
        // Clear existing timeout
        if (saveTimeout) {
            clearTimeout(saveTimeout);
        }

        // Debounce the save operation
        saveTimeout = setTimeout(() => {
            try {
                // Filter out excluded fields
                const dataToSave = { ...data };
                excludeFields.forEach((field) => {
                    delete dataToSave[field];
                });

                const dataString = JSON.stringify(dataToSave);
                
                // Only save if data has changed
                if (dataString !== lastSavedData) {
                    localStorage.setItem(storageKey, dataString);
                    lastSavedData = dataString;
                    
                    // Update last saved timestamp
                    localStorage.setItem(`${storageKey}_timestamp`, new Date().toISOString());
                    
                    onSave?.(dataToSave);
                }
            } catch (error) {
                console.error('Error saving form data:', error);
            }
        }, debounceMs);
    };

    /**
     * Restore form data from localStorage
     */
    const restore = (): T | null => {
        try {
            const savedData = localStorage.getItem(storageKey);
            if (savedData) {
                const parsed = JSON.parse(savedData) as T;
                onRestore?.(parsed);
                return parsed;
            }
        } catch (error) {
            console.error('Error restoring form data:', error);
        }
        return null;
    };

    /**
     * Clear saved form data
     */
    const clear = () => {
        try {
            localStorage.removeItem(storageKey);
            localStorage.removeItem(`${storageKey}_timestamp`);
            lastSavedData = null;
        } catch (error) {
            console.error('Error clearing form data:', error);
        }
    };

    /**
     * Check if there's saved data
     */
    const hasSavedData = (): boolean => {
        try {
            return localStorage.getItem(storageKey) !== null;
        } catch {
            return false;
        }
    };

    /**
     * Get last saved timestamp
     */
    const getLastSavedTime = (): Date | null => {
        try {
            const timestamp = localStorage.getItem(`${storageKey}_timestamp`);
            return timestamp ? new Date(timestamp) : null;
        } catch {
            return null;
        }
    };

    /**
     * Get saved data without restoring
     */
    const peek = (): T | null => {
        try {
            const savedData = localStorage.getItem(storageKey);
            return savedData ? (JSON.parse(savedData) as T) : null;
        } catch {
            return null;
        }
    };

    return {
        save,
        restore,
        clear,
        hasSavedData,
        getLastSavedTime,
        peek,
    };
}

/**
 * React hook for autosave functionality
 */
export function useAutosave<T extends Record<string, any>>(
    formData: T,
    options: AutosaveOptions
) {
    const autosaveRef = useRef(createAutosave<T>(options));
    const autosave = autosaveRef.current;

    // Save on form data changes
    useEffect(() => {
        autosave.save(formData);
    }, [formData, autosave]);

    // Warn before leaving with unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (autosave.hasSavedData()) {
                e.preventDefault();
                e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
                return e.returnValue;
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [autosave]);

    return {
        restore: autosave.restore,
        clear: autosave.clear,
        hasSavedData: autosave.hasSavedData,
        getLastSavedTime: autosave.getLastSavedTime,
    };
}

/**
 * Save form data to sessionStorage (temporary, cleared on tab close)
 */
export function saveToSession<T extends Record<string, any>>(
    key: string,
    data: T
): void {
    try {
        sessionStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to sessionStorage:', error);
    }
}

/**
 * Restore form data from sessionStorage
 */
export function restoreFromSession<T>(key: string): T | null {
    try {
        const saved = sessionStorage.getItem(key);
        return saved ? (JSON.parse(saved) as T) : null;
    } catch (error) {
        console.error('Error restoring from sessionStorage:', error);
        return null;
    }
}

/**
 * Clear form data from sessionStorage
 */
export function clearSession(key: string): void {
    try {
        sessionStorage.removeItem(key);
    } catch (error) {
        console.error('Error clearing sessionStorage:', error);
    }
}

