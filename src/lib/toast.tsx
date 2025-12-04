import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Info, AlertTriangle, X, Undo } from 'lucide-react';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastOptions {
  duration?: number;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  action?: ToastAction;
  onUndo?: () => void;
}

// Custom Toast Component with Actions
const CustomToast = ({
  message,
  type,
  action,
  onUndo,
  onDismiss,
}: {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  action?: ToastAction;
  onUndo?: () => void;
  onDismiss: () => void;
}) => {
  const icons = {
    success: <CheckCircle size={20} style={{ color: '#11766e' }} />,
    error: <XCircle size={20} style={{ color: '#dc2626' }} />,
    info: <Info size={20} style={{ color: '#3b82f6' }} />,
    warning: <AlertTriangle size={20} style={{ color: '#f59e0b' }} />,
  };

  const bgColors = {
    success: '#f0fdfa',
    error: '#fef2f2',
    info: '#eff6ff',
    warning: '#fffbeb',
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: bgColors[type],
        padding: '16px',
        borderRadius: '12px',
        minWidth: '320px',
        maxWidth: '420px',
      }}
    >
      <div style={{ flexShrink: 0 }}>{icons[type]}</div>
      <div style={{ flex: 1, fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>
        {message}
      </div>
      {onUndo && (
        <button
          onClick={() => {
            onUndo();
            onDismiss();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            background: 'transparent',
            border: '1px solid #11766e',
            borderRadius: '6px',
            padding: '4px 10px',
            color: '#11766e',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#11766e';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#11766e';
          }}
        >
          <Undo size={14} />
          Undo
        </button>
      )}
      {action && (
        <button
          onClick={() => {
            action.onClick();
            onDismiss();
          }}
          style={{
            background: '#11766e',
            border: 'none',
            borderRadius: '6px',
            padding: '6px 12px',
            color: 'white',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#0d5c56';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#11766e';
          }}
        >
          {action.label}
        </button>
      )}
      <button
        onClick={onDismiss}
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: '#9ca3af',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = '#1f2937';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = '#9ca3af';
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
};

// Enhanced Toast Functions
export const showToast = {
  success: (message: string, options?: ToastOptions) => {
    const toastId = toast.custom(
      (t) => (
        <CustomToast
          message={message}
          type="success"
          action={options?.action}
          onUndo={options?.onUndo}
          onDismiss={() => toast.dismiss(t.id)}
        />
      ),
      {
        duration: options?.duration || 4000,
        position: options?.position || 'top-right',
      }
    );
    return toastId;
  },

  error: (message: string, options?: ToastOptions) => {
    const toastId = toast.custom(
      (t) => (
        <CustomToast
          message={message}
          type="error"
          action={options?.action}
          onUndo={options?.onUndo}
          onDismiss={() => toast.dismiss(t.id)}
        />
      ),
      {
        duration: options?.duration || 5000,
        position: options?.position || 'top-right',
      }
    );
    return toastId;
  },

  info: (message: string, options?: ToastOptions) => {
    const toastId = toast.custom(
      (t) => (
        <CustomToast
          message={message}
          type="info"
          action={options?.action}
          onUndo={options?.onUndo}
          onDismiss={() => toast.dismiss(t.id)}
        />
      ),
      {
        duration: options?.duration || 4000,
        position: options?.position || 'top-right',
      }
    );
    return toastId;
  },

  warning: (message: string, options?: ToastOptions) => {
    const toastId = toast.custom(
      (t) => (
        <CustomToast
          message={message}
          type="warning"
          action={options?.action}
          onUndo={options?.onUndo}
          onDismiss={() => toast.dismiss(t.id)}
        />
      ),
      {
        duration: options?.duration || 4000,
        position: options?.position || 'top-right',
      }
    );
    return toastId;
  },

  loading: (message: string = 'Loading...') => {
    return toast.loading(message);
  },

  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    }
  ) => {
    return toast.promise(promise, messages);
  },

  dismiss: (toastId?: string) => {
    toast.dismiss(toastId);
  },

  dismissAll: () => {
    toast.dismiss();
  },
};

// Simple alias for backward compatibility
export const notify = showToast;

// Usage Examples (for documentation):
/*

// Basic Usage
import { showToast } from '@/lib/toast';

showToast.success('Operation completed successfully!');
showToast.error('Something went wrong!');
showToast.info('New features available!');
showToast.warning('Your session is about to expire.');

// With Action Button
showToast.success('File uploaded successfully!', {
  action: {
    label: 'View',
    onClick: () => router.push('/files'),
  },
});

// With Undo
showToast.success('Item deleted', {
  onUndo: () => {
    // Restore the item
    restoreItem(itemId);
  },
});

// Custom Duration
showToast.info('This message stays longer', {
  duration: 8000, // 8 seconds
});

// Custom Position
showToast.success('Bottom notification', {
  position: 'bottom-center',
});

// Loading State
const toastId = showToast.loading('Uploading file...');
// ... do upload
showToast.dismiss(toastId);
showToast.success('Upload complete!');

// Promise-based
showToast.promise(
  uploadFile(file),
  {
    loading: 'Uploading...',
    success: 'Upload complete!',
    error: 'Upload failed!',
  }
);

// Dismiss All
showToast.dismissAll();

*/

