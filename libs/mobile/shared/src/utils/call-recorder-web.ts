/**
 * Web-specific call recording implementation
 * Uses MediaRecorder API for web browsers
 */

export interface WebRecordingOptions {
  mimeType?: string;
  videoBitsPerSecond?: number;
  audioBitsPerSecond?: number;
}

export class WebCallRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private isRecording = false;
  private startTime = 0;

  /**
   * Start recording
   */
  async startRecording(stream: MediaStream, options: WebRecordingOptions = {}): Promise<void> {
    if (this.isRecording) {
      throw new Error('Recording already in progress');
    }

    if (typeof MediaRecorder === 'undefined') {
      throw new Error('MediaRecorder API not available');
    }

    this.stream = stream;
    this.recordedChunks = [];
    this.startTime = Date.now();

    // Determine MIME type
    const mimeType = options.mimeType || 
      (MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : 'video/mp4');

    this.mediaRecorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: options.videoBitsPerSecond || 5000000,
      audioBitsPerSecond: options.audioBitsPerSecond || 128000,
    });

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    this.mediaRecorder.onerror = (event) => {
      console.error('MediaRecorder error:', event);
    };

    this.mediaRecorder.start(1000); // Collect data every second
    this.isRecording = true;
  }

  /**
   * Stop recording
   */
  async stopRecording(): Promise<{ blob: Blob; url: string; duration: number }> {
    if (!this.isRecording || !this.mediaRecorder) {
      throw new Error('No recording in progress');
    }

    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('MediaRecorder not initialized'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const duration = Math.floor((Date.now() - this.startTime) / 1000);
        const blob = new Blob(this.recordedChunks, {
          type: this.mediaRecorder?.mimeType || 'video/webm',
        });
        const url = URL.createObjectURL(blob);

        this.isRecording = false;
        this.mediaRecorder = null;
        this.recordedChunks = [];

        resolve({ blob, url, duration });
      };

      this.mediaRecorder.stop();
    });
  }

  /**
   * Pause recording
   */
  pause(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
    }
  }

  /**
   * Resume recording
   */
  resume(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
    }
  }

  /**
   * Check if recording
   */
  getIsRecording(): boolean {
    return this.isRecording;
  }

  /**
   * Cleanup
   */
  cleanup(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    this.isRecording = false;
    this.mediaRecorder = null;
    this.recordedChunks = [];
  }
}
