import apiClient from './api/client';
import { retryRequest } from './api/retry';
import { ApiError, getErrorMessage, ErrorType } from './api/errorHandler';

export interface Document {
    id: string;
    name: string;
    status: 'PENDING' | 'UPLOADED' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
    category?: string;
    type?: string;
    url?: string;
    requestedAt?: string;
    createdAt?: string;
    notes?: string;
    caseId?: string;
}

interface DocumentsResponse {
    documents: Document[];
    total?: number;
}

export const documentService = {
    /**
     * Get all documents for the authenticated patient across all cases
     */
    getAllDocuments: async (): Promise<Document[]> => {
        try {
            const response = await retryRequest(() =>
                apiClient.get<DocumentsResponse>('/api/patient/documents')
            );
            return response.data.documents || [];
        } catch (error) {
            console.error('Error fetching all documents:', error);
            const apiError = error as ApiError;
            if (apiError.type === ErrorType.UNAUTHORIZED || apiError.type === ErrorType.FORBIDDEN) {
                throw apiError;
            }
            return [];
        }
    },

    /**
     * Get all documents for a case
     */
    getDocuments: async (caseId: string): Promise<Document[]> => {
        try {
            const response = await retryRequest(() =>
                apiClient.get<DocumentsResponse>(
                    `/api/patient/cases/${caseId}/documents`
                )
            );
            return response.data.documents || [];
        } catch (error) {
            console.error('Error fetching documents:', error);
            const apiError = error as ApiError;
            
            if (apiError.type === ErrorType.UNAUTHORIZED || apiError.type === ErrorType.FORBIDDEN) {
                throw apiError;
            }
            
            return [];
        }
    },

    /**
     * Upload a document for a case
     * Note: File uploads are not retried by default due to potential duplicate uploads
     */
    uploadDocument: async (
        caseId: string,
        file: {
            uri: string;
            name: string;
            type: string;
            size?: number;
        },
        category: string = 'MEDICAL_REPORT'
    ): Promise<Document> => {
        try {
            // Create FormData for file upload
            const formData = new FormData();
            
            // For React Native, we need to handle file uploads differently
            // The file.uri should be a local file path
            formData.append('file', {
                uri: file.uri,
                name: file.name,
                type: file.type,
            } as any);
            formData.append('name', file.name);
            formData.append('type', file.type);
            formData.append('category', category);
            if (file.size) {
                formData.append('size', file.size.toString());
            }

            // Use longer timeout for file uploads
            const response = await apiClient.post<{ document: Document }>(
                `/api/patient/cases/${caseId}/documents`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    timeout: 60000, // 60 seconds for file uploads
                }
            );
            return response.data.document;
        } catch (error) {
            console.error('Error uploading document:', error);
            const apiError = error as ApiError;
            throw new Error(getErrorMessage(apiError));
        }
    },

    /**
     * Get document requests for a case
     */
    getDocumentRequests: async (caseId?: string): Promise<any[]> => {
        try {
            const params = caseId ? { caseId } : {};
            const response = await retryRequest(() =>
                apiClient.get('/api/patient/documents/requests', { params })
            );
            return response.data.requests || [];
        } catch (error) {
            console.error('Error fetching document requests:', error);
            const apiError = error as ApiError;
            
            if (apiError.type === ErrorType.UNAUTHORIZED || apiError.type === ErrorType.FORBIDDEN) {
                throw apiError;
            }
            
            return [];
        }
    },
};
