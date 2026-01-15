/**
 * WebRTC Configuration Utility
 * Handles TURN/STUN server configuration from environment variables
 */

export interface IceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

/**
 * Get ICE servers configuration from environment variables
 */
export function getIceServers(): IceServer[] {
  const servers: IceServer[] = [];

  // Default STUN servers
  servers.push({ urls: 'stun:stun.l.google.com:19302' });
  servers.push({ urls: 'stun:stun1.l.google.com:19302' });

  // TURN servers from environment variables
  const turnServerUrl = process.env.EXPO_PUBLIC_TURN_SERVER_URL;
  const turnServerUsername = process.env.EXPO_PUBLIC_TURN_SERVER_USERNAME;
  const turnServerCredential = process.env.EXPO_PUBLIC_TURN_SERVER_CREDENTIAL;

  if (turnServerUrl) {
    servers.push({
      urls: turnServerUrl,
      username: turnServerUsername,
      credential: turnServerCredential,
    });
  }

  // Additional TURN servers (comma-separated)
  const additionalTurnServers = process.env.EXPO_PUBLIC_ADDITIONAL_TURN_SERVERS;
  if (additionalTurnServers) {
    try {
      const serversList = JSON.parse(additionalTurnServers);
      servers.push(...serversList);
    } catch (e) {
      console.warn('Failed to parse additional TURN servers:', e);
    }
  }

  return servers;
}

/**
 * Get WebRTC configuration with ICE servers
 */
export function getWebRTCConfiguration(): RTCConfiguration {
  return {
    iceServers: getIceServers(),
    iceCandidatePoolSize: 10,
  };
}
