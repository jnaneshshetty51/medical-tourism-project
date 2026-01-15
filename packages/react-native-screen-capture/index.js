/**
 * React Native Screen Capture Module
 * Provides screen capture functionality for iOS (ReplayKit) and Android (MediaProjection)
 */

import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const { ScreenCaptureModule } = NativeModules;

// Safely initialize event emitter only if module exists
const eventEmitter = ScreenCaptureModule ? new NativeEventEmitter(ScreenCaptureModule) : null;

class ScreenCapture {
  /**
   * Check if screen capture is available
   */
  static isAvailable() {
    if (!ScreenCaptureModule) {
      return false;
    }
    return ScreenCaptureModule.isAvailable();
  }

  /**
   * Start screen capture
   * @returns {Promise<{streamId: string}>} Promise that resolves with stream ID
   */
  static async startCapture() {
    if (!ScreenCaptureModule) {
      console.warn('ScreenCaptureModule is not available in this environment');
      return { streamId: null };
    }
    return ScreenCaptureModule.startCapture();
  }

  /**
   * Stop screen capture
   * @returns {Promise<void>}
   */
  static async stopCapture() {
    if (!ScreenCaptureModule) {
      return Promise.resolve();
    }
    return ScreenCaptureModule.stopCapture();
  }

  /**
   * Check if currently capturing
   * @returns {Promise<boolean>}
   */
  static async isCapturing() {
    if (!ScreenCaptureModule) {
      return false;
    }
    return ScreenCaptureModule.isCapturing();
  }

  /**
   * Add event listener for capture events
   * @param {string} eventName - Event name ('started', 'stopped', 'error')
   * @param {Function} callback - Callback function
   * @returns {Function} Unsubscribe function
   */
  static addListener(eventName, callback) {
    if (!eventEmitter) {
      return () => { }; // No-op unsubscribe
    }
    return eventEmitter.addListener(`ScreenCapture:${eventName}`, callback);
  }

  /**
   * Remove all listeners
   */
  static removeAllListeners() {
    if (eventEmitter) {
      eventEmitter.removeAllListeners();
    }
  }
}

export default ScreenCapture;
