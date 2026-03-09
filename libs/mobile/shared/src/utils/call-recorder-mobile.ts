/**
 * Mobile-specific call recording implementation
 * Uses react-native-audio-recorder-player and react-native-vision-camera
 */

// @ts-ignore
import { Platform } from 'react-native';
import { RecordingOptions } from './call-recorder';

// Import native modules
let AudioRecorderPlayer: any = null;
let VisionCamera: any = null;

try {
  AudioRecorderPlayer = require('react-native-audio-recorder-player').default;
} catch (e) {
  console.warn('react-native-audio-recorder-player not available');
}

try {
  VisionCamera = require('react-native-vision-camera').default;
} catch (e) {
  console.warn('react-native-vision-camera not available');
}

export interface MobileRecordingState {
  audioRecorder: any;
  videoRecorder: any;
  audioPath: string | null;
  videoPath: string | null;
  startTime: number;
}

export class MobileCallRecorder {
  private state: MobileRecordingState | null = null;

  /**
   * Check if recording modules are available
   */
  static isAvailable(): boolean {
    return AudioRecorderPlayer !== null || VisionCamera !== null;
  }

  /**
   * Start audio recording
   */
  async startAudioRecording(options: RecordingOptions = {}): Promise<string> {
    if (!AudioRecorderPlayer) {
      throw new Error('react-native-audio-recorder-player not available');
    }

    const audioRecorder = new AudioRecorderPlayer();

    const audioSet = {
      AudioEncoderAndroid:
        AudioRecorderPlayer.AudioEncoderAndroidType[
          (options.audioCodec?.toUpperCase() as any) || 'AAC'
        ] || AudioRecorderPlayer.AudioEncoderAndroidType.AAC,
      AudioSourceAndroid: AudioRecorderPlayer.AudioSourceAndroidType.MIC,
      AVEncoderAudioQualityKeyIOS:
        AudioRecorderPlayer.AVEncoderAudioQualityIOS[
          (options.audioCodec?.toUpperCase() as any) || 'high'
        ] || AudioRecorderPlayer.AVEncoderAudioQualityIOS.high,
      AVNumberOfChannelsKeyIOS: 2,
      AVFormatIDKeyIOS:
        AudioRecorderPlayer.AVEncodingOption[
          (options.audioCodec?.toLowerCase() as any) || 'aac'
        ] || AudioRecorderPlayer.AVEncodingOption.aac,
      AudioSamplingRate: options.audioSamplingRate || 44100,
      AudioBitrate: options.audioBitrate || 128000,
    };

    const uri = await audioRecorder.startRecorder(undefined, audioSet);
    audioRecorder.addRecordBackListener((e: any) => {
      console.log('Recording progress:', e.currentPosition);
    });

    return uri;
  }

  /**
   * Stop audio recording
   */
  async stopAudioRecording(audioRecorder: any): Promise<string> {
    if (!audioRecorder) {
      throw new Error('Audio recorder not initialized');
    }

    const result = await audioRecorder.stopRecorder();
    audioRecorder.removeRecordBackListener();
    return result;
  }

  /**
   * Start video recording with VisionCamera
   * Note: This is a placeholder - actual implementation depends on VisionCamera setup
   */
  async startVideoRecording(
    localStream: any,
    options: RecordingOptions = {}
  ): Promise<string> {
    if (!VisionCamera) {
      throw new Error('react-native-vision-camera not available');
    }

    // Note: VisionCamera recording implementation
    // This requires:
    // 1. Camera instance from VisionCamera
    // 2. Recording configuration
    // 3. Start recording
    
    // Example implementation (actual API may vary):
    /*
    const camera = await VisionCamera.getCamera('back');
    const videoPath = await camera.startRecording({
      videoCodec: options.videoCodec || 'h264',
      videoBitrate: options.videoBitrate || 5000000,
      resolution: options.videoResolution || { width: 1920, height: 1080 },
    });
    return videoPath;
    */

    throw new Error(
      'Video recording with VisionCamera requires camera setup. See documentation.'
    );
  }

  /**
   * Stop video recording
   */
  async stopVideoRecording(videoRecorder: any): Promise<string> {
    if (!videoRecorder) {
      throw new Error('Video recorder not initialized');
    }

    // Stop VisionCamera recording
    // const result = await videoRecorder.stopRecording();
    // return result.path;

    throw new Error('Video recording stop implementation pending');
  }

  /**
   * Request camera permissions (for VisionCamera)
   */
  async requestCameraPermissions(): Promise<boolean> {
    if (!VisionCamera) {
      return false;
    }

    try {
      const status = await VisionCamera.requestCameraPermission();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }

  /**
   * Request microphone permissions (for audio recording)
   */
  async requestMicrophonePermissions(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      // iOS permissions are handled by the library
      return true;
    }

    // Android permissions
    try {
      const { PermissionsAndroid } = require('react-native');
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message: 'We need access to your microphone to record the call',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error('Error requesting microphone permission:', error);
      return false;
    }
  }
}

export const mobileCallRecorder = new MobileCallRecorder();
