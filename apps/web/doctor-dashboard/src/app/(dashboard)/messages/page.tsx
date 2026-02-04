'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService } from '@/lib/api/messages';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { Mail, MailOpen, Send, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function MessagesPage() {
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({ caseId: '', content: '' });
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-messages'],
    queryFn: () => messagesService.getAll(),
    retry: 2,
  });

  const sendMessageMutation = useMutation({
    mutationFn: messagesService.send,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-messages'] });
      setShowCompose(false);
      setComposeData({ caseId: '', content: '' });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <TableSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load messages"
          />
        </div>
      </div>
    );
  }

  const unreadCount = data?.messages?.filter((m) => m.unread).length || 0;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
              <p className="mt-1 text-sm text-gray-600">
                {unreadCount > 0 ? `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` : 'All messages read'}
              </p>
            </div>
            <button
              onClick={() => setShowCompose(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="h-4 w-4" />
              New Message
            </button>
          </div>
        </div>

        {showCompose && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Compose Message</h2>
                  <button
                    onClick={() => {
                      setShowCompose(false);
                      setComposeData({ caseId: '', content: '' });
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (composeData.caseId && composeData.content.trim()) {
                      sendMessageMutation.mutate({
                        caseId: composeData.caseId,
                        content: composeData.content,
                      });
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Case ID
                    </label>
                    <input
                      type="text"
                      value={composeData.caseId}
                      onChange={(e) => setComposeData({ ...composeData, caseId: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Message
                    </label>
                    <textarea
                      value={composeData.content}
                      onChange={(e) => setComposeData({ ...composeData, content: e.target.value })}
                      required
                      rows={6}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCompose(false);
                        setComposeData({ caseId: '', content: '' });
                      }}
                      className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={sendMessageMutation.isPending || !composeData.caseId || !composeData.content.trim()}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="h-4 w-4" />
                      {sendMessageMutation.isPending ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <h2 className="font-semibold text-gray-900">Inbox</h2>
            </div>
            {data?.messages && data.messages.length > 0 ? (
              <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
                {data.messages.map((message) => (
                  <button
                    key={message.id}
                    onClick={() => setSelectedMessage(message.id)}
                    className={`w-full text-left p-4 hover:bg-gray-50 transition ${
                      selectedMessage === message.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                    } ${message.unread ? 'bg-blue-50' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      {message.unread ? (
                        <Mail className="h-4 w-4 text-blue-600 mt-1" />
                      ) : (
                        <MailOpen className="h-4 w-4 text-gray-400 mt-1" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {message.from}
                        </p>
                        <p className="text-sm font-medium text-gray-900 truncate mb-1">
                          {message.subject}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {message.preview}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {format(new Date(message.timestamp), 'MMM dd, h:mm a')}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No messages</p>
              </div>
            )}
          </div>

          <div className="md:col-span-2 bg-white rounded-lg shadow-sm overflow-hidden">
            {selectedMessage ? (
              (() => {
                const message = data?.messages?.find((m) => m.id === selectedMessage);
                if (!message) return null;
                return (
                  <div className="h-full flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                      <h2 className="text-lg font-semibold text-gray-900">{message.subject}</h2>
                      <p className="text-sm text-gray-600 mt-1">
                        From: {message.from} • {format(new Date(message.timestamp), 'MMM dd, yyyy h:mm a')}
                      </p>
                    </div>
                    <div className="flex-1 px-6 py-4 overflow-y-auto">
                      <p className="text-gray-700 whitespace-pre-wrap">{message.preview}</p>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="h-full flex items-center justify-center p-12">
                <div className="text-center">
                  <MailOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Select a message to view</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
