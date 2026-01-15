'use client';

import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      containerClassName="toast-container"
      containerStyle={{
        top: 20,
        right: 20,
      }}
      toastOptions={{
        // Default options
        duration: 4000,
        style: {
          background: '#fff',
          color: '#1f2937',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1), 0 4px 10px rgba(0, 0, 0, 0.08)',
          maxWidth: '420px',
          fontSize: '14px',
          fontWeight: '500',
          border: '1px solid #e5e7eb',
        },
        // Success
        success: {
          duration: 4000,
          iconTheme: {
            primary: '#11766e',
            secondary: '#fff',
          },
          style: {
            background: '#fff',
            border: '1px solid #14b8a6',
            boxShadow: '0 10px 25px rgba(17, 118, 110, 0.15), 0 4px 10px rgba(17, 118, 110, 0.1)',
          },
        },
        // Error
        error: {
          duration: 5000,
          iconTheme: {
            primary: '#dc2626',
            secondary: '#fff',
          },
          style: {
            background: '#fff',
            border: '1px solid #fca5a5',
            boxShadow: '0 10px 25px rgba(220, 38, 38, 0.15), 0 4px 10px rgba(220, 38, 38, 0.1)',
          },
        },
        // Loading
        loading: {
          duration: Infinity,
          iconTheme: {
            primary: '#11766e',
            secondary: '#fff',
          },
        },
      }}
    />
  );
}

