'use client';

import { MessageSquare, Building2, User } from 'lucide-react';
import { DashboardWidget } from './DashboardWidget';
import { Message } from '@/lib/api/dashboard';
import { formatDistanceToNow } from 'date-fns';

interface MessagesWidgetProps {
  messages: Message[];
  onClick?: () => void;
}

export function MessagesWidget({ messages, onClick }: MessagesWidgetProps) {
  const unreadCount = messages.filter((msg) => msg.unread).length;
  const recentMessages = messages.slice(0, 2);

  return (
    <DashboardWidget
      title="Messages"
      icon={MessageSquare}
      iconColor="text-purple-600"
      badge={unreadCount > 0 ? unreadCount : undefined}
      href="/messages"
      onClick={onClick}
    >
      {recentMessages.length === 0 ? (
        <p className="text-sm text-gray-500">No messages</p>
      ) : (
        <div className="space-y-3">
          {recentMessages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {msg.fromType === 'HOSPITAL' ? (
                  <Building2 className="h-5 w-5 text-purple-600" />
                ) : (
                  <User className="h-5 w-5 text-purple-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-900">{msg.from}</p>
                  {msg.unread && (
                    <span className="h-2 w-2 rounded-full bg-purple-600"></span>
                  )}
                </div>
                <p className="text-xs text-gray-600 truncate">{msg.subject}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardWidget>
  );
}
