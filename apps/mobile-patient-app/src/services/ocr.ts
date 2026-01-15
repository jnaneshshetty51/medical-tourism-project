/**
 * OCR Service
 * Handles text extraction from images using backend API
 */

import apiClient from './api/client';

export interface OCRResponse {
  text: string;
  confidence?: number;
  language?: string;
}

/**
 * Extract text from an image URL using backend OCR service
 */
export async function extractTextFromImage(imageUrl: string): Promise<string> {
  try {
    const response = await apiClient.post<OCRResponse>('/api/patient/documents/ocr', {
      imageUrl,
    });
    
    return response.data.text || '';
  } catch (error: any) {
    // If backend OCR is not available, fallback to client-side or return error
    if (error?.response?.status === 404 || error?.response?.status === 501) {
      throw new Error('OCR service is not available. Please contact support.');
    }
    throw new Error(error?.response?.data?.message || 'Failed to extract text from image');
  }
}

/**
 * Extract text from a local image file
 */
export async function extractTextFromLocalImage(imageUri: string): Promise<string> {
  try {
    // For local files, we need to upload first or use a different approach
    // This is a placeholder - implementation depends on backend API
    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'image.jpg',
    } as any);

    const response = await apiClient.post<OCRResponse>('/api/patient/documents/ocr/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.text || '';
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || 'Failed to extract text from image');
  }
}
