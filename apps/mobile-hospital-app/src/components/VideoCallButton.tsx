/**
 * Video Call Button Component
 * Handles video call integration with provider detection and better UI
 */

import { View, Text, StyleSheet, TouchableOpacity, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../theme';

type VideoCallProvider = 'ZOOM' | 'GOOGLE_MEET' | 'MICROSOFT_TEAMS' | 'JITSI' | 'OTHER';

interface VideoCallButtonProps {
  meetingLink: string | null | undefined;
  provider?: string;
  appointmentTitle?: string;
  variant?: 'default' | 'compact' | 'icon';
  onPress?: () => void;
}

export function detectVideoCallProvider(url: string): VideoCallProvider {
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('zoom.us') || lowerUrl.includes('zoom.com')) {
    return 'ZOOM';
  }
  if (lowerUrl.includes('meet.google.com') || lowerUrl.includes('google.com/meet')) {
    return 'GOOGLE_MEET';
  }
  if (lowerUrl.includes('teams.microsoft.com') || lowerUrl.includes('teams.live.com')) {
    return 'MICROSOFT_TEAMS';
  }
  if (lowerUrl.includes('meet.jit.si') || lowerUrl.includes('jitsi')) {
    return 'JITSI';
  }
  return 'OTHER';
}

export function getProviderIcon(provider: VideoCallProvider): string {
  switch (provider) {
    case 'ZOOM':
      return 'videocam';
    case 'GOOGLE_MEET':
      return 'logo-google';
    case 'MICROSOFT_TEAMS':
      return 'logo-microsoft';
    case 'JITSI':
      return 'videocam-outline';
    default:
      return 'videocam-outline';
  }
}

export function getProviderName(provider: VideoCallProvider): string {
  switch (provider) {
    case 'ZOOM':
      return 'Zoom';
    case 'GOOGLE_MEET':
      return 'Google Meet';
    case 'MICROSOFT_TEAMS':
      return 'Microsoft Teams';
    case 'JITSI':
      return 'Jitsi Meet';
    default:
      return 'Video Call';
  }
}

export default function VideoCallButton({
  meetingLink,
  provider,
  appointmentTitle,
  variant = 'default',
  onPress,
}: VideoCallButtonProps) {
  if (!meetingLink) {
    return null;
  }

  const detectedProvider = detectVideoCallProvider(meetingLink);
  const displayProvider = provider || detectedProvider;
  const providerIcon = getProviderIcon(displayProvider as VideoCallProvider);
  const providerName = getProviderName(displayProvider as VideoCallProvider);

  const handleJoinCall = async () => {
    if (onPress) {
      onPress();
      return;
    }

    try {
      const canOpen = await Linking.canOpenURL(meetingLink);
      if (canOpen) {
        await Linking.openURL(meetingLink);
      } else {
        Alert.alert(
          'Cannot Open Link',
          `Unable to open ${providerName} link. Please make sure the ${providerName} app is installed or copy the link manually.`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Copy Link',
              onPress: () => {
                // In a real app, you'd use Clipboard API
                Alert.alert('Link', meetingLink);
              },
            },
          ]
        );
      }
    } catch (error: any) {
      Alert.alert('Error', `Failed to open video call: ${error.message || 'Unknown error'}`);
    }
  };

  if (variant === 'icon') {
    return (
      <TouchableOpacity style={styles.iconButton} onPress={handleJoinCall}>
        <Ionicons name={providerIcon as any} size={24} color={colors.primary.DEFAULT} />
      </TouchableOpacity>
    );
  }

  if (variant === 'compact') {
    return (
      <TouchableOpacity style={styles.compactButton} onPress={handleJoinCall}>
        <Ionicons name={providerIcon as any} size={18} color="#fff" />
        <Text style={styles.compactButtonText}>Join</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.button} onPress={handleJoinCall}>
      <View style={styles.buttonContent}>
        <View style={styles.iconContainer}>
          <Ionicons name={providerIcon as any} size={24} color="#fff" />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.buttonTitle}>Join Video Call</Text>
          <Text style={styles.buttonSubtitle}>{providerName}</Text>
          {appointmentTitle && (
            <Text style={styles.appointmentTitle} numberOfLines={1}>
              {appointmentTitle}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#fff" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
    padding: spacing.base,
    marginVertical: spacing.sm,
    ...shadows.md,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
    marginBottom: 2,
  },
  buttonSubtitle: {
    fontSize: typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 2,
  },
  appointmentTitle: {
    fontSize: typography.fontSize.xs,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  compactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.status.success,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  compactButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
