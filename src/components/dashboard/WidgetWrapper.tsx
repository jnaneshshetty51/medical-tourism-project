'use client';

import { useState } from 'react';
import { GripVertical, RefreshCw, Settings } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import styles from './WidgetWrapper.module.css';

interface WidgetWrapperProps {
    id: string;
    title?: string;
    children: React.ReactNode;
    onRefresh?: () => void | Promise<void>;
    onSettings?: () => void;
    refreshing?: boolean;
    className?: string;
}

export default function WidgetWrapper({
    id,
    title,
    children,
    onRefresh,
    onSettings,
    refreshing = false,
    className = '',
}: WidgetWrapperProps) {
    const [isHovered, setIsHovered] = useState(false);
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`${styles.widgetWrapper} ${className} ${isDragging ? styles.dragging : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {(isHovered || isDragging) && (
                <div className={styles.widgetHeader}>
                    <div className={styles.dragHandle} {...attributes} {...listeners}>
                        <GripVertical className="w-4 h-4" />
                    </div>
                    {title && <span className={styles.widgetTitle}>{title}</span>}
                    <div className={styles.widgetActions}>
                        {onRefresh && (
                            <button
                                onClick={onRefresh}
                                disabled={refreshing}
                                className={styles.actionButton}
                                title="Refresh"
                            >
                                <RefreshCw
                                    className={`w-4 h-4 ${refreshing ? styles.spinning : ''}`}
                                />
                            </button>
                        )}
                        {onSettings && (
                            <button
                                onClick={onSettings}
                                className={styles.actionButton}
                                title="Settings"
                            >
                                <Settings className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            )}
            <div className={styles.widgetContent}>{children}</div>
        </div>
    );
}

