'use client';

import { useState } from 'react';
import { CheckSquare, Square, Trash2, Edit, Download, Send } from 'lucide-react';
import styles from './BulkActions.module.css';

interface BulkActionsProps {
    selectedItems: string[];
    totalItems: number;
    onSelectAll: () => void;
    onDeselectAll: () => void;
    onBulkAction: (action: string, itemIds: string[]) => Promise<void>;
    availableActions?: string[];
}

export default function BulkActions({
    selectedItems,
    totalItems,
    onSelectAll,
    onDeselectAll,
    onBulkAction,
    availableActions = ['delete', 'export', 'update'],
}: BulkActionsProps) {
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const allSelected = selectedItems.length === totalItems && totalItems > 0;

    const handleBulkAction = async (action: string) => {
        if (selectedItems.length === 0) {
            alert('Please select items first');
            return;
        }

        if (action === 'delete' && !confirm(`Are you sure you want to delete ${selectedItems.length} item(s)?`)) {
            return;
        }

        try {
            setActionLoading(action);
            await onBulkAction(action, selectedItems);
            onDeselectAll();
        } catch (error) {
            console.error(`Error performing ${action}:`, error);
            alert(`Failed to ${action} items. Please try again.`);
        } finally {
            setActionLoading(null);
        }
    };

    if (selectedItems.length === 0) {
        return (
            <div className={styles.bulkBar}>
                <button
                    onClick={allSelected ? onDeselectAll : onSelectAll}
                    className={styles.selectAllButton}
                >
                    {allSelected ? (
                        <>
                            <CheckSquare className={styles.icon} />
                            Deselect All
                        </>
                    ) : (
                        <>
                            <Square className={styles.icon} />
                            Select All ({totalItems})
                        </>
                    )}
                </button>
            </div>
        );
    }

    return (
        <div className={styles.bulkBar}>
            <div className={styles.selectionInfo}>
                <CheckSquare className={styles.icon} />
                <span className={styles.count}>
                    {selectedItems.length} of {totalItems} selected
                </span>
                <button onClick={onDeselectAll} className={styles.clearButton}>
                    Clear
                </button>
            </div>
            <div className={styles.actions}>
                {availableActions.includes('update') && (
                    <button
                        onClick={() => handleBulkAction('update')}
                        disabled={actionLoading !== null}
                        className={styles.actionButton}
                    >
                        <Edit className={styles.icon} />
                        Update Status
                    </button>
                )}
                {availableActions.includes('export') && (
                    <button
                        onClick={() => handleBulkAction('export')}
                        disabled={actionLoading !== null}
                        className={styles.actionButton}
                    >
                        <Download className={styles.icon} />
                        Export
                    </button>
                )}
                {availableActions.includes('send') && (
                    <button
                        onClick={() => handleBulkAction('send')}
                        disabled={actionLoading !== null}
                        className={styles.actionButton}
                    >
                        <Send className={styles.icon} />
                        Send
                    </button>
                )}
                {availableActions.includes('delete') && (
                    <button
                        onClick={() => handleBulkAction('delete')}
                        disabled={actionLoading !== null}
                        className={`${styles.actionButton} ${styles.danger}`}
                    >
                        <Trash2 className={styles.icon} />
                        {actionLoading === 'delete' ? 'Deleting...' : 'Delete'}
                    </button>
                )}
            </div>
        </div>
    );
}












