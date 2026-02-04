'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService } from '@/lib/api/messages';
import { casesService } from '@/lib/api/cases';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { Mail, MailOpen, Building2, User, Send, X, Plus, CheckCircle2, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function MessagesPage() {
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({ caseId: '', content: '' });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Fetch cases for dropdown
  const { data: casesData } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
  });

  // Fetch messages for selected case
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-messages', selectedCaseId],
    queryFn: () => {
      if (!selectedCaseId) {
        // Return empty if no case selected
        return Promise.resolve({ messages: [] });
      }
      return messagesService.getAll(selectedCaseId);
    },
    enabled: !!selectedCaseId,
    retry: 2,
  });

  const sendMessageMutation = useMutation({
    mutationFn: messagesService.send,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-messages'] });
      setShowCompose(false);
      setComposeData({ caseId: '', content: '' });
      setSuccessMessage('Message sent successfully!');
      setErrorMessage(null);
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (error: any) => {
      setErrorMessage(error.message || 'Failed to send message. Please try again.');
      setSuccessMessage(null);
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Messages</h1>
          <TableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Messages</h1>
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load messages"
          />
        </div>
      </div>
    );
  }

  const unreadCount = selectedCaseId ? (data?.messages?.filter((m) => m.unread).length || 0) : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
              <p className="mt-1 text-sm text-gray-600">
                {selectedCaseId 
                  ? (unreadCount > 0 ? `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` : 'All messages read')
                  : 'Select a case to view messages'}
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

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <p className="text-sm text-green-800">{successMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-600" />
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        {/* Case Selector */}
        <div className="mb-6 bg-white rounded-lg shadow-sm p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Case to View Messages
          </label>
          <select
            value={selectedCaseId || ''}
            onChange={(e) => setSelectedCaseId(e.target.value || null)}
            className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">-- Select a case --</option>
            {casesData?.cases?.map((caseItem) => (
              <option key={caseItem.id} value={caseItem.id}>
                {caseItem.treatmentType || 'Case'} - {caseItem.id.slice(0, 8)}... ({caseItem.status})
              </option>
            ))}
          </select>
        </div>

        {/* Compose Modal */}
        {showCompose && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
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
                    setErrorMessage(null);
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
                      Case
                    </label>
                    <select
                      value={composeData.caseId}
                      onChange={(e) => setComposeData({ ...composeData, caseId: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a case</option>
                      {casesData?.cases?.map((caseItem) => (
                        <option key={caseItem.id} value={caseItem.id}>
                          {caseItem.treatmentType || 'Case'} - {caseItem.id.slice(0, 8)}...
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Message
                    </label>
                    <textarea
                      value={composeData.content}
                      onChange={(e) => setComposeData({ ...composeData, content: e.target.value })}
                      placeholder="Type your message..."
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
                  {sendMessageMutation.error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-800">
                        {sendMessageMutation.error instanceof Error 
                          ? sendMessageMutation.error.message 
                          : 'Failed to send message'}
                      </p>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        )}

        {!selectedCaseId ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Select a case to view messages</p>
            <p className="text-sm text-gray-500 mt-2">Choose a case from the dropdown above to see your messages</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Messages List */}
            <div className="md:col-span-1 bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                <h2 className="font-semibold text-gray-900">Inbox</h2>
              </div>
              {isLoading ? (
                <div className="p-4">
                  <div className="animate-pulse space-y-3">
                    <div className="h-16 bg-gray-200 rounded"></div>
                    <div className="h-16 bg-gray-200 rounded"></div>
                    <div className="h-16 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ) : data?.messages && data.messages.length > 0 ? (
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
                      <div className={`p-2 rounded-lg ${
                        message.fromType === 'HOSPITAL' ? 'bg-purple-100' : 'bg-green-100'
                      }`}>
                        {message.fromType === 'HOSPITAL' ? (
                          <Building2 className="h-4 w-4 text-purple-600" />
                        ) : (
                          <User className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {message.from}
                          </p>
                          {message.unread && (
                            <span className="h-2 w-2 bg-blue-600 rounded-full flex-shrink-0"></span>
                          )}
                        </div>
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
                <p className="text-sm text-gray-500 mt-2">You have no messages yet</p>
              </div>
              ) : (
                <div className="p-12 text-center">
                  <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No messages</p>
                  <p className="text-sm text-gray-500 mt-2">You have no messages for this case yet</p>
                </div>
              )}
            </div>

            {/* Message Detail */}
            <div className="md:col-span-2 bg-white rounded-lg shadow-sm overflow-hidden">
            {selectedMessage ? (
              (() => {
                const message = data?.messages?.find((m) => m.id === selectedMessage);
                if (!message) return null;
                return (
                  <div className="h-full flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900">{message.subject}</h2>
                          <p className="text-sm text-gray-600 mt-1">
                            From: {message.from} • {format(new Date(message.timestamp), 'MMM dd, yyyy h:mm a')}
                          </p>
                        </div>
                        {message.unread && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                            Unread
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 px-6 py-4 overflow-y-auto">
                      <div className="prose max-w-none">
                        <p className="text-gray-700 whitespace-pre-wrap">{message.preview}</p>
                      </div>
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
        )}
      </div>
    </div>
  );
}
