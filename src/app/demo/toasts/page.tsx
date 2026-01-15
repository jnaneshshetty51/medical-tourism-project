'use client';

import { useState } from 'react';
import { showToast } from '@/lib/toast';
import styles from './toasts.module.css';

export default function ToastDemo() {
  const [counter, setCounter] = useState(0);

  const handleBasicSuccess = () => {
    showToast.success('Operation completed successfully! ✅');
  };

  const handleBasicError = () => {
    showToast.error('Something went wrong. Please try again. ❌');
  };

  const handleBasicInfo = () => {
    showToast.info('New features are now available! 🎉');
  };

  const handleBasicWarning = () => {
    showToast.warning('Your session will expire in 5 minutes. ⚠️');
  };

  const handleWithAction = () => {
    showToast.success('File uploaded successfully!', {
      action: {
        label: 'View',
        onClick: () => alert('Viewing file...'),
      },
    });
  };

  const handleWithUndo = () => {
    const oldCounter = counter;
    setCounter(0);
    showToast.success('Counter reset to 0', {
      onUndo: () => {
        setCounter(oldCounter);
        showToast.info('Counter restored!');
      },
    });
  };

  const handleLongDuration = () => {
    showToast.info('This message will stay for 10 seconds...', {
      duration: 10000,
    });
  };

  const handleBottomPosition = () => {
    showToast.success('This appears at the bottom! 👇', {
      position: 'bottom-center',
    });
  };

  const handleTopLeft = () => {
    showToast.info('Top left corner! 👈', {
      position: 'top-left',
    });
  };

  const handleMultiple = () => {
    showToast.success('First notification');
    setTimeout(() => showToast.info('Second notification'), 500);
    setTimeout(() => showToast.warning('Third notification'), 1000);
  };

  const handleLoading = () => {
    const toastId = showToast.loading('Processing...');
    setTimeout(() => {
      showToast.dismiss(toastId);
      showToast.success('Done!');
    }, 3000);
  };

  const handlePromise = () => {
    const fakeApiCall = new Promise((resolve) => {
      setTimeout(() => resolve({ data: 'Success!' }), 3000);
    });

    showToast.promise(fakeApiCall, {
      loading: 'Uploading file...',
      success: 'File uploaded successfully!',
      error: 'Upload failed!',
    });
  };

  const handleDismissAll = () => {
    showToast.dismissAll();
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>🔔 Toast Notifications Demo</h1>
        <p className={styles.subtitle}>
          Modern, non-intrusive notifications with actions, undo, and animations
        </p>
      </div>

      {/* Counter Demo */}
      <div className={styles.section}>
        <div className={styles.counterCard}>
          <h2 className={styles.counterTitle}>Undo Demo Counter</h2>
          <div className={styles.counterValue}>{counter}</div>
          <div className={styles.counterActions}>
            <button onClick={() => setCounter(counter + 1)} className={styles.btnPrimary}>
              Increment
            </button>
            <button onClick={handleWithUndo} className={styles.btnSecondary}>
              Reset with Undo
            </button>
          </div>
        </div>
      </div>

      {/* Basic Toasts */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Basic Toast Types</h2>
        <div className={styles.grid}>
          <button onClick={handleBasicSuccess} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#f0fdfa', color: '#11766e' }}>
              ✅
            </div>
            <h3 className={styles.cardTitle}>Success</h3>
            <p className={styles.cardDesc}>Green checkmark with success message</p>
          </button>

          <button onClick={handleBasicError} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#fef2f2', color: '#dc2626' }}>
              ❌
            </div>
            <h3 className={styles.cardTitle}>Error</h3>
            <p className={styles.cardDesc}>Red cross with error message</p>
          </button>

          <button onClick={handleBasicInfo} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#eff6ff', color: '#3b82f6' }}>
              ℹ️
            </div>
            <h3 className={styles.cardTitle}>Info</h3>
            <p className={styles.cardDesc}>Blue info icon with message</p>
          </button>

          <button onClick={handleBasicWarning} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#fffbeb', color: '#f59e0b' }}>
              ⚠️
            </div>
            <h3 className={styles.cardTitle}>Warning</h3>
            <p className={styles.cardDesc}>Yellow alert with warning</p>
          </button>
        </div>
      </div>

      {/* Advanced Features */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Advanced Features</h2>
        <div className={styles.grid}>
          <button onClick={handleWithAction} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#f0fdfa', color: '#11766e' }}>
              🔘
            </div>
            <h3 className={styles.cardTitle}>Action Button</h3>
            <p className={styles.cardDesc}>Toast with clickable action</p>
          </button>

          <button onClick={handleWithUndo} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#f0fdfa', color: '#11766e' }}>
              ↩️
            </div>
            <h3 className={styles.cardTitle}>Undo Action</h3>
            <p className={styles.cardDesc}>Revert changes with undo</p>
          </button>

          <button onClick={handleLoading} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#f0fdfa', color: '#11766e' }}>
              ⏳
            </div>
            <h3 className={styles.cardTitle}>Loading State</h3>
            <p className={styles.cardDesc}>Show progress indicator</p>
          </button>

          <button onClick={handlePromise} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#f0fdfa', color: '#11766e' }}>
              🎯
            </div>
            <h3 className={styles.cardTitle}>Promise Toast</h3>
            <p className={styles.cardDesc}>Auto-update based on promise</p>
          </button>
        </div>
      </div>

      {/* Positioning */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Position Customization</h2>
        <div className={styles.grid}>
          <button onClick={handleTopLeft} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#eff6ff', color: '#3b82f6' }}>
              ↖️
            </div>
            <h3 className={styles.cardTitle}>Top Left</h3>
            <p className={styles.cardDesc}>Position: top-left</p>
          </button>

          <button onClick={handleBottomPosition} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#eff6ff', color: '#3b82f6' }}>
              ↙️
            </div>
            <h3 className={styles.cardTitle}>Bottom Center</h3>
            <p className={styles.cardDesc}>Position: bottom-center</p>
          </button>

          <button onClick={handleLongDuration} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#eff6ff', color: '#3b82f6' }}>
              ⏱️
            </div>
            <h3 className={styles.cardTitle}>Long Duration</h3>
            <p className={styles.cardDesc}>Stays for 10 seconds</p>
          </button>

          <button onClick={handleMultiple} className={styles.card}>
            <div className={styles.cardIcon} style={{ background: '#eff6ff', color: '#3b82f6' }}>
              📚
            </div>
            <h3 className={styles.cardTitle}>Multiple Stack</h3>
            <p className={styles.cardDesc}>Show 3 toasts at once</p>
          </button>
        </div>
      </div>

      {/* Control */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Control</h2>
        <button onClick={handleDismissAll} className={styles.btnDanger}>
          Dismiss All Notifications
        </button>
      </div>

      {/* Code Examples */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Code Examples</h2>
        <div className={styles.codeBlock}>
          <pre>{`// Import
import { showToast } from '@/lib/toast';

// Basic Usage
showToast.success('Success message!');
showToast.error('Error message!');
showToast.info('Info message!');
showToast.warning('Warning message!');

// With Action Button
showToast.success('File uploaded!', {
  action: {
    label: 'View',
    onClick: () => router.push('/files'),
  },
});

// With Undo
showToast.success('Item deleted', {
  onUndo: () => restoreItem(),
});

// Custom Duration
showToast.info('Custom duration', {
  duration: 8000, // 8 seconds
});

// Custom Position
showToast.success('Bottom toast', {
  position: 'bottom-center',
});

// Loading State
const id = showToast.loading('Processing...');
// ...later
showToast.dismiss(id);
showToast.success('Done!');

// Promise-based
showToast.promise(apiCall(), {
  loading: 'Uploading...',
  success: 'Upload complete!',
  error: 'Upload failed!',
});

// Dismiss All
showToast.dismissAll();`}</pre>
        </div>
      </div>
    </div>
  );
}

