import React from 'react';
import { FileText, MessageSquare, Users, Clock, LayoutGrid, File } from 'lucide-react';

interface Tab {
    id: string;
    label: string;
    icon: React.ReactNode;
}

interface CaseTabsProps {
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

const tabs: Tab[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'quote', label: 'Quote', icon: <FileText className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', icon: <File className="w-4 h-4" /> },
    { id: 'communication', label: 'Communication', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'team', label: 'Team', icon: <Users className="w-4 h-4" /> },
    { id: 'timeline', label: 'Timeline', icon: <Clock className="w-4 h-4" /> },
];

export default function CaseTabs({ activeTab, onTabChange }: CaseTabsProps) {
    return (
        <div className="border-b border-gray-200 bg-white rounded-t-2xl">
            <nav className="flex space-x-1 px-6 pt-4" aria-label="Case tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`
                            flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-t-xl transition-all
                            ${activeTab === tab.id
                                ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }
                        `}
                        aria-current={activeTab === tab.id ? 'page' : undefined}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                    </button>
                ))}
            </nav>
        </div>
    );
}
