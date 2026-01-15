'use client';

import { FileText, AlertCircle } from 'lucide-react';
import { DashboardWidget } from './DashboardWidget';
import { DocumentRequest } from '@/lib/api/dashboard';
import { format, parseISO, isPast } from 'date-fns';

interface DocumentsWidgetProps {
  documents: DocumentRequest[];
  onClick?: () => void;
}

export function DocumentsWidget({ documents, onClick }: DocumentsWidgetProps) {
  const pendingCount = documents.filter((doc) => doc.status === 'PENDING').length;
  const urgentDocs = documents.filter(
    (doc) => doc.status === 'PENDING' && isPast(parseISO(doc.dueDate))
  ).length;

  return (
    <DashboardWidget
      title="Document Requests"
      icon={FileText}
      iconColor="text-orange-600"
      badge={pendingCount > 0 ? pendingCount : undefined}
      href="/documents"
      onClick={onClick}
    >
      {documents.length === 0 ? (
        <p className="text-sm text-gray-500">No document requests</p>
      ) : (
        <div className="space-y-3">
          {documents.slice(0, 2).map((doc) => {
            const isOverdue = isPast(parseISO(doc.dueDate));
            return (
              <div key={doc.id} className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <div
                    className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      isOverdue ? 'bg-red-100' : 'bg-orange-100'
                    }`}
                  >
                    {isOverdue ? (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    ) : (
                      <FileText className="h-5 w-5 text-orange-600" />
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{doc.documentType}</p>
                  <p className="text-xs text-gray-500">Requested by {doc.requestedBy}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs ${
                        isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'
                      }`}
                    >
                      Due: {format(parseISO(doc.dueDate), 'MMM dd')}
                    </span>
                    {isOverdue && (
                      <span className="text-xs text-red-600 font-medium">Overdue</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardWidget>
  );
}
