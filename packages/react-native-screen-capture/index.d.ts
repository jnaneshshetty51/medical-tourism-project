/**
 * TypeScript definitions for React Native Screen Capture
 */

export interface ScreenCaptureResult {
  streamId: string;
}

export interface ScreenCaptureError {
  code: string;
  message: string;
}

export default class ScreenCapture {
  /**
   * Check if screen capture is available
   */
  static isAvailable(): Promise<boolean>;

  /**
   * Start screen capture
   * @returns Promise that resolves with stream ID
   */
  static startCapture(): Promise<ScreenCaptureResult>;

  /**
   * Stop screen capture
   */
  static stopCapture(): Promise<void>;

  /**
   * Check if currently capturing
   */
  static isCapturing(): Promise<boolean>;

  /**
   * Add event listener
   * @param eventName Event name ('started', 'stopped', 'error')
   * @param callback Callback function
   * @returns Unsubscribe function
   */
  static addListener(
    eventName: 'started' | 'stopped' | 'error',
    callback: (data: any) => void
  ): () => void;

  /**
   * Remove all listeners
   */
  static removeAllListeners(): void;
}
