'use client';

import React from 'react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
    DropAnimation,
} from '@dnd-kit/core';
import {
    sortableKeyboardCoordinates,
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { createPortal } from 'react-dom';

// Types
type Lead = any; // Will replace with actual Lead type import
type Column = {
    id: string;
    title: string;
    leads: Lead[];
};

interface KanbanBoardProps {
    columns: Column[];
    onDragEnd: (result: any) => void;
    onLeadClick: (leadId: string) => void;
}

// Sortable Item Component
function SortableItem({ lead, onClick }: { lead: Lead; onClick: () => void }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: lead.id, data: { lead } });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`bg-white p-3 rounded-md shadow-sm border border-gray-200 mb-3 cursor-grab hover:shadow-md transition-shadow group ${isDragging ? "ring-2 ring-blue-500" : ""}`}
            onClick={(e) => {
                // Prevent click when dragging
                if (!isDragging) onClick();
            }}
        >
            <div className="flex justify-between items-start mb-2">
                <h4 className="font-medium text-gray-900 line-clamp-1 group-hover:text-blue-600">{lead.name || 'Unknown Lead'}</h4>
                <span className={`text-xs px-2 py-0.5 rounded-full ${lead.temperature === 'HOT' ? 'bg-red-100 text-red-700' :
                        lead.temperature === 'WARM' ? 'bg-orange-100 text-orange-700' :
                            'bg-blue-100 text-blue-700'
                    }`}>
                    {lead.score}
                </span>
            </div>
            <div className="text-xs text-gray-500 mb-2 truncate">
                {lead.treatmentType || 'General Inquiry'}
            </div>
            <div className="flex justify-between items-center text-xs text-gray-400">
                <span>{lead.hospital?.name || 'Multiple'}</span>
                <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
            </div>
        </div>
    );
}

// Column Component
function KanbanColumn({ column, onLeadClick }: { column: Column; onLeadClick: (id: string) => void }) {
    const { setNodeRef } = useDroppable({ id: column.id });

    return (
        <div className="flex flex-col min-w-[280px] w-[280px] bg-gray-50/50 rounded-lg p-3 mr-4 h-full border border-gray-100">
            <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                    {column.title}
                    <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">{column.leads.length}</span>
                </h3>
            </div>

            <div ref={setNodeRef} className="flex-1 overflow-y-auto min-h-[100px] scrollbar-hide">
                <SortableContext items={column.leads.map(l => l.id)} strategy={verticalListSortingStrategy}>
                    {column.leads.map((lead) => (
                        <SortableItem key={lead.id} lead={lead} onClick={() => onLeadClick(lead.id)} />
                    ))}
                </SortableContext>
            </div>
        </div>
    );
}

import { useDroppable } from '@dnd-kit/core';

export default function KanbanBoard({ columns, onDragEnd, onLeadClick }: KanbanBoardProps) {
    const [activeLead, setActiveLead] = React.useState<Lead | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // 5px drag to activate
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const lead = active.data.current?.lead;
        if (lead) setActiveLead(lead);
    };

    const dropAnimation: DropAnimation = {
        sideEffects: defaultDropAnimationSideEffects({
            styles: {
                active: {
                    opacity: '0.5',
                },
            },
        }),
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={(event) => {
                setActiveLead(null);
                onDragEnd(event);
            }}
        >
            <div className="flex h-full overflow-x-auto pb-4 pt-2 px-1 items-start">
                {columns.map((col) => (
                    <KanbanColumn key={col.id} column={col} onLeadClick={onLeadClick} />
                ))}
            </div>

            {createPortal(
                <DragOverlay dropAnimation={dropAnimation}>
                    {activeLead ? (
                        <div className="bg-white p-3 rounded-md shadow-lg border-2 border-blue-500 w-[260px] cursor-grabbing rotate-2">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-medium text-gray-900 line-clamp-1">{activeLead.name}</h4>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${activeLead.temperature === 'HOT' ? 'bg-red-100 text-red-700' :
                                        activeLead.temperature === 'WARM' ? 'bg-orange-100 text-orange-700' :
                                            'bg-blue-100 text-blue-700'
                                    }`}>
                                    {activeLead.score}
                                </span>
                            </div>
                            <div className="text-xs text-gray-500 mb-2 truncate">
                                {activeLead.treatmentType || 'General Inquiry'}
                            </div>
                        </div>
                    ) : null}
                </DragOverlay>,
                document.body
            )}
        </DndContext>
    );
}
