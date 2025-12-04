'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { 
  Video, VideoOff, Mic, MicOff, Monitor, MonitorOff, 
  Phone, PhoneOff, Settings, MessageSquare, FileText, 
  Pen, Download, Users, Signal, Maximize2, Minimize2, Camera
} from 'lucide-react';
import styles from './VideoConsultationRoom.module.css';

interface Participant {
  id: string;
  name: string;
  role: 'doctor' | 'patient';
  videoEnabled: boolean;
  audioEnabled: boolean;
  stream?: MediaStream;
}

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: Date;
}

interface ConsultationRoomProps {
  appointmentId: string;
  roomId: string;
  isDoctor?: boolean;
}

export default function VideoConsultationRoom({ appointmentId, roomId, isDoctor = false }: ConsultationRoomProps) {
  const { data: session } = useSession();
  
  // Video states
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  
  // UI states
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [callQuality, setCallQuality] = useState<'excellent' | 'good' | 'poor'>('excellent');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [inWaitingRoom, setInWaitingRoom] = useState(!isDoctor);
  const [callStarted, setCallStarted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  // Chat states
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  
  // Refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    initializeMedia();
    
    // Join room
    if (!inWaitingRoom) {
      joinConsultationRoom();
    }
    
    // Call duration timer
    const timer = setInterval(() => {
      if (callStarted) {
        setCallDuration(prev => prev + 1);
      }
    }, 1000);

    return () => {
      cleanup();
      clearInterval(timer);
    };
  }, []);

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Monitor connection quality
      monitorCallQuality(stream);
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Could not access camera/microphone. Please check permissions.');
    }
  };

  const joinConsultationRoom = async () => {
    // In production, connect to signaling server via Socket.io
    // For now, simulating join
    setCallStarted(true);
    setInWaitingRoom(false);

    // Initialize WebRTC peer connection
    const configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    };

    peerConnectionRef.current = new RTCPeerConnection(configuration);

    // Add local stream tracks
    if (localStream) {
      localStream.getTracks().forEach(track => {
        peerConnectionRef.current?.addTrack(track, localStream);
      });
    }

    // Handle remote stream
    peerConnectionRef.current.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStream(remoteStream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
    };

    console.log('Joined consultation room:', roomId);
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      setVideoEnabled(videoTrack.enabled);
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setAudioEnabled(audioTrack.enabled);
    }
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      // Stop screen share
      if (screenVideoRef.current?.srcObject) {
        const stream = screenVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        screenVideoRef.current.srcObject = null;
      }
      setScreenSharing(false);
    } else {
      // Start screen share
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: { cursor: 'always' },
          audio: false,
        });

        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = screenStream;
        }

        // Replace video track in peer connection
        if (peerConnectionRef.current && localStream) {
          const videoTrack = screenStream.getVideoTracks()[0];
          const sender = peerConnectionRef.current.getSenders().find(s => s.track?.kind === 'video');
          sender?.replaceTrack(videoTrack);

          videoTrack.onended = () => {
            toggleScreenShare(); // Stop when user stops sharing
          };
        }

        setScreenSharing(true);
      } catch (error) {
        console.error('Error sharing screen:', error);
      }
    }
  };

  const startRecording = () => {
    if (!localStream) return;

    try {
      // Combine local and remote streams for recording
      const combinedStream = new MediaStream();
      
      if (localStream) {
        localStream.getTracks().forEach(track => combinedStream.addTrack(track));
      }
      if (remoteStream) {
        remoteStream.getTracks().forEach(track => combinedStream.addTrack(track));
      }

      const recorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp9',
      });

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `consultation-${roomId}-${Date.now()}.webm`;
        a.click();
        recordedChunksRef.current = [];
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const endCall = () => {
    if (confirm('Are you sure you want to end the consultation?')) {
      cleanup();
      window.location.href = isDoctor ? '/hospital/appointments' : '/patient/appointments';
    }
  };

  const cleanup = () => {
    // Stop all media tracks
    localStream?.getTracks().forEach(track => track.stop());
    remoteStream?.getTracks().forEach(track => track.stop());
    
    // Close peer connection
    peerConnectionRef.current?.close();
    
    // Stop recording if active
    if (isRecording) {
      stopRecording();
    }
  };

  const sendChatMessage = () => {
    if (!chatInput.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: session?.user?.id || 'guest',
      senderName: session?.user?.name || 'Guest',
      message: chatInput,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setChatInput('');

    // In production, send via Socket.io to other participant
  };

  const monitorCallQuality = (stream: MediaStream) => {
    // Simulate quality monitoring
    // In production, use getStats() API
    setInterval(() => {
      const qualities: ('excellent' | 'good' | 'poor')[] = ['excellent', 'good', 'poor'];
      setCallQuality(qualities[Math.floor(Math.random() * 3)]);
    }, 5000);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Waiting Room
  if (inWaitingRoom) {
    return (
      <div className={styles.waitingRoom}>
        <div className={styles.waitingContent}>
          <div className={styles.waitingIcon}>
            <Users size={64} />
          </div>
          <h2>Waiting Room</h2>
          <p>The doctor will join shortly. Please wait...</p>
          
          {/* Video preview */}
          <div className={styles.previewContainer}>
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className={styles.previewVideo}
            />
            <div className={styles.previewControls}>
              <button onClick={toggleVideo} className={styles.previewButton}>
                {videoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
              </button>
              <button onClick={toggleAudio} className={styles.previewButton}>
                {audioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
            </div>
          </div>

          <button onClick={() => setInWaitingRoom(false)} className={styles.joinButton}>
            Join Consultation Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.consultationRoom} ${isFullscreen ? styles.fullscreen : ''}`}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.roomInfo}>
            <Video size={20} />
            <span className={styles.roomTitle}>Video Consultation</span>
          </div>
          <div className={styles.duration}>
            <span className={styles.durationTime}>{formatDuration(callDuration)}</span>
          </div>
          <div className={`${styles.qualityIndicator} ${styles[callQuality]}`}>
            <Signal size={16} />
            <span>{callQuality}</span>
          </div>
        </div>

        <div className={styles.headerRight}>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={styles.headerButton}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
          <button onClick={endCall} className={styles.endCallButton} title="End call">
            <PhoneOff size={20} />
          </button>
        </div>
      </div>

      {/* Video Grid */}
      <div className={styles.videoGrid}>
        {/* Remote Video (Doctor/Patient) */}
        <div className={styles.remoteVideo}>
          {remoteStream ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className={styles.video}
            />
          ) : (
            <div className={styles.videoPlaceholder}>
              <Users size={64} />
              <p>Waiting for participant...</p>
            </div>
          )}
          
          {/* Screen Share Display */}
          {screenSharing && (
            <div className={styles.screenShareOverlay}>
              <video
                ref={screenVideoRef}
                autoPlay
                playsInline
                className={styles.screenVideo}
              />
            </div>
          )}
        </div>

        {/* Local Video (Picture-in-Picture) */}
        <div className={styles.localVideo}>
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className={styles.video}
          />
          <div className={styles.localLabel}>You</div>
        </div>
      </div>

      {/* Whiteboard */}
      {showWhiteboard && (
        <div className={styles.whiteboardPanel}>
          <div className={styles.whiteboardHeader}>
            <h3>Whiteboard</h3>
            <button onClick={() => setShowWhiteboard(false)}>×</button>
          </div>
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className={styles.whiteboard}
          />
          <div className={styles.whiteboardTools}>
            <button className={styles.toolButton}>Pen</button>
            <button className={styles.toolButton}>Eraser</button>
            <button className={styles.toolButton}>Clear</button>
            <button className={styles.toolButton}>Save</button>
          </div>
        </div>
      )}

      {/* Chat Panel */}
      {showChat && (
        <div className={styles.chatPanel}>
          <div className={styles.chatHeader}>
            <h3>Chat</h3>
            <button onClick={() => setShowChat(false)}>×</button>
          </div>
          <div className={styles.chatMessages}>
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`${styles.chatMessage} ${
                  msg.senderId === session?.user?.id ? styles.own : styles.other
                }`}
              >
                <div className={styles.messageSender}>{msg.senderName}</div>
                <div className={styles.messageText}>{msg.message}</div>
                <div className={styles.messageTime}>
                  {msg.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
          <div className={styles.chatInput}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
              placeholder="Type a message..."
              className={styles.chatTextField}
            />
            <button onClick={sendChatMessage} className={styles.chatSendButton}>
              Send
            </button>
          </div>
        </div>
      )}

      {/* Documents Panel */}
      {showDocuments && (
        <div className={styles.documentsPanel}>
          <div className={styles.documentsHeader}>
            <h3>Shared Documents</h3>
            <button onClick={() => setShowDocuments(false)}>×</button>
          </div>
          <div className={styles.documentsList}>
            <div className={styles.uploadArea}>
              <FileText size={32} />
              <p>Drag & drop documents or click to upload</p>
              <button className={styles.uploadButton}>Upload Document</button>
            </div>
          </div>
        </div>
      )}

      {/* Control Bar */}
      <div className={styles.controls}>
        <div className={styles.controlsLeft}>
          <button
            onClick={toggleVideo}
            className={`${styles.controlButton} ${!videoEnabled ? styles.danger : ''}`}
            title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
          >
            {videoEnabled ? <Video size={24} /> : <VideoOff size={24} />}
          </button>

          <button
            onClick={toggleAudio}
            className={`${styles.controlButton} ${!audioEnabled ? styles.danger : ''}`}
            title={audioEnabled ? 'Mute' : 'Unmute'}
          >
            {audioEnabled ? <Mic size={24} /> : <MicOff size={24} />}
          </button>

          <button
            onClick={toggleScreenShare}
            className={`${styles.controlButton} ${screenSharing ? styles.active : ''}`}
            title={screenSharing ? 'Stop sharing' : 'Share screen'}
          >
            {screenSharing ? <MonitorOff size={24} /> : <Monitor size={24} />}
          </button>
        </div>

        <div className={styles.controlsCenter}>
          <button
            onClick={() => setShowChat(!showChat)}
            className={`${styles.controlButton} ${showChat ? styles.active : ''}`}
            title="Chat"
          >
            <MessageSquare size={24} />
          </button>

          <button
            onClick={() => setShowWhiteboard(!showWhiteboard)}
            className={`${styles.controlButton} ${showWhiteboard ? styles.active : ''}`}
            title="Whiteboard"
          >
            <Pen size={24} />
          </button>

          <button
            onClick={() => setShowDocuments(!showDocuments)}
            className={`${styles.controlButton} ${showDocuments ? styles.active : ''}`}
            title="Documents"
          >
            <FileText size={24} />
          </button>

          {isDoctor && (
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`${styles.controlButton} ${isRecording ? styles.recording : ''}`}
              title={isRecording ? 'Stop recording' : 'Start recording'}
            >
              <Camera size={24} />
              {isRecording && <span className={styles.recordingDot} />}
            </button>
          )}
        </div>

        <div className={styles.controlsRight}>
          <button onClick={endCall} className={styles.endCallButton} title="End call">
            <Phone size={24} />
            End Call
          </button>
        </div>
      </div>

      {/* Recording Indicator */}
      {isRecording && (
        <div className={styles.recordingIndicator}>
          <span className={styles.recordingDot} />
          Recording in progress
        </div>
      )}
    </div>
  );
}

