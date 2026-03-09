/**
 * Call Recording Utility
 * Handles video call recording using native modules
 */

// @ts-ignore
import { Platform } from 'react-native';
import { mobileCallRecorder } from './call-recorder-mobile';

declare const __DEV__: boolean;
declare const MediaRecorder: any;
declare const Blob: any;
declare const URL: any;

// Import native recording modules (optional - only if available)
let AudioRecorderPlayer: any = null;
let VisionCamera: any = null;

try {
  AudioRecorderPlayer = require('react-native-audio-recorder-player').default;
} catch (e) {
  if (__DEV__) {
    console.log('Audio recording module not available (expected if not in development build)');
  }
}

try {
  VisionCamera = require('react-native-vision-camera').default;
} catch (e) {
  if (__DEV__) {
    console.log('Vision Camera module not available (expected if not in development build)');
  }
}

export interface RecordingOptions {
  audioCodec?: string;
  outputFormat?: string;
  audioBitrate?: number;
  audioSamplingRate?: number;
  videoCodec?: string;
  videoBitrate?: number;
  videoResolution?: { width: number; height: number };
}

export interface RecordingResult {
  audioPath?: string;
  videoPath?: string;
  duration: number;
  fileSize?: number;
}

class CallRecorder {
  private audioRecorder: any = null;
  private videoRecorder: any = null;
  private isRecording = false;
  private recordingStartTime = 0;
  private audioPath: string | null = null;
  private videoPath: string | null = null;

  /**
   * Check if recording is available
   */
  static isAvailable(): boolean {
    if (Platform.OS === 'web') {
      return typeof MediaRecorder !== 'undefined';
    }
    return AudioRecorderPlayer !== null || VisionCamera !== null;
  }

  /**
   * Start recording
   */
  async startRecording(
    options: RecordingOptions = {},
    localStream: any
  ): Promise<void> {
    if (this.isRecording) {
      throw new Error('Recording is already in progress');
    }

    if (Platform.OS === 'web') {
      // Web: Use MediaRecorder API
      return this.startWebRecording(localStream, options);
    }

    // Mobile: Use native modules
    this.recordingStartTime = Date.now();
    this.isRecording = true;

    try {
      // Request permissions first
      if (AudioRecorderPlayer) {
        const hasMicPermission = await mobileCallRecorder.requestMicrophonePermissions();
        if (!hasMicPermission) {
          throw new Error('Microphone permission denied');
        }
      }

      if (VisionCamera && localStream) {
        const hasCameraPermission = await mobileCallRecorder.requestCameraPermissions();
        if (!hasCameraPermission) {
          console.warn('Camera permission denied, recording audio only');
        }
      }

      // Start audio recording
      if (AudioRecorderPlayer) {
        this.audioRecorder = new AudioRecorderPlayer();
        const audioPath = await this.audioRecorder.startRecorder(
          undefined,
          {
            AudioEncoderAndroid: AudioRecorderPlayer.AudioEncoderAndroidType.AAC,
            AudioSourceAndroid: AudioRecorderPlayer.AudioSourceAndroidType.MIC,
            AVEncoderAudioQualityKeyIOS: AudioRecorderPlayer.AVEncoderAudioQualityIOS.high,
            AVNumberOfChannelsKeyIOS: 2,
            AVFormatIDKeyIOS: AudioRecorderPlayer.AVEncodingOption.aac,
            AudioSamplingRate: options.audioSamplingRate || 44100,
            AudioBitrate: options.audioBitrate || 128000,
          }
        );
        this.audioPath = audioPath;
      }

      // Start video recording (if VisionCamera is available and permission granted)
      if (VisionCamera && localStream) {
        try {
          const videoPath = await mobileCallRecorder.startVideoRecording(localStream, options);
          this.videoPath = videoPath;
        } catch (videoError) {
          console.warn('Video recording failed, continuing with audio only:', videoError);
          // Continue with audio-only recording
        }
      }

      if (!this.audioPath && !this.videoPath) {
        throw new Error('No recording modules available');
      }
    } catch (error) {
      this.isRecording = false;
      throw error;
    }
  }

  /**
   * Stop recording
   */
  async stopRecording(): Promise<RecordingResult> {
    if (!this.isRecording) {
      throw new Error('No recording in progress');
    }

    const duration = Math.floor((Date.now() - this.recordingStartTime) / 1000);

    if (Platform.OS === 'web') {
      return this.stopWebRecording(duration);
    }

    try {
      // Stop audio recording
      let audioPath = this.audioPath;
      if (AudioRecorderPlayer && this.audioRecorder) {
        try {
          const result = await this.audioRecorder.stopRecorder();
          this.audioRecorder.removeRecordBackListener();
          audioPath = result;
        } catch (error) {
          console.error('Error stopping audio recording:', error);
        }
        this.audioRecorder = null;
      }

      // Stop video recording
      let videoPath = this.videoPath;
      if (VisionCamera && this.videoRecorder) {
        try {
          const result = await mobileCallRecorder.stopVideoRecording(this.videoRecorder);
          videoPath = result;
        } catch (error) {
          console.error('Error stopping video recording:', error);
        }
        this.videoRecorder = null;
      }

      this.isRecording = false;
      this.audioPath = null;
      this.videoPath = null;

      return {
        audioPath: audioPath || undefined,
        videoPath: videoPath || undefined,
        duration,
      };
    } catch (error) {
      this.isRecording = false;
      throw error;
    }
  }

  /**
   * Check if currently recording
   */
  getIsRecording(): boolean {
    return this.isRecording;
  }


  /**
   * Start web recording
   */
  private async startWebRecording(
    localStream: any,
    options: RecordingOptions
  ): Promise<void> {
    if (typeof MediaRecorder === 'undefined') {
      throw new Error('MediaRecorder not available');
    }

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : 'video/mp4';

    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(localStream, {
      mimeType,
      videoBitsPerSecond: options.videoBitrate || 5000000,
      audioBitsPerSecond: options.audioBitrate || 128000,
    });

    recorder.ondataavailable = (event: any) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    // Store chunks and recorder for stop
    (recorder as any).chunks = chunks;
    (recorder as any).mimeType = mimeType;

    this.videoRecorder = recorder;
    this.isRecording = true;
    recorder.start(1000); // Collect data every second
  }

  /**
   * Stop web recording
   */
  private async stopWebRecording(duration: number): Promise<RecordingResult> {
    return new Promise((resolve, reject) => {
      if (!this.videoRecorder || this.videoRecorder.state === 'inactive') {
        resolve({ duration });
        return;
      }

      const recorder = this.videoRecorder as MediaRecorder;
      const chunks = (recorder as any).chunks as Blob[];
      const mimeType = (recorder as any).mimeType as string;

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);

        resolve({
          duration,
          videoPath: url, // Web uses blob URL
          fileSize: blob.size,
        });
      };

      recorder.onerror = (event: any) => {
        reject(new Error('Recording error occurred'));
      };

      recorder.stop();
    });
  }

  /**
   * Cleanup
   */
  cleanup(): void {
    if (this.audioRecorder) {
      try {
        this.audioRecorder.stopRecorder();
        this.audioRecorder.removeRecordBackListener();
      } catch (e) {
        console.warn('Error stopping audio recorder:', e);
      }
      this.audioRecorder = null;
    }

    if (this.videoRecorder) {
      try {
        // Cleanup video recorder
      } catch (e) {
        console.warn('Error stopping video recorder:', e);
      }
      this.videoRecorder = null;
    }

    this.isRecording = false;
    this.audioPath = null;
    this.videoPath = null;
  }
}

export const callRecorder = new CallRecorder();
