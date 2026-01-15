/**
 * Social Sharing Service
 * Handles sharing content to social media and other platforms
 */

import * as Sharing from 'expo-sharing';
import { Platform, Alert } from 'react-native';
import * as Linking from 'expo-linking';

export interface ShareContent {
  title: string;
  message: string;
  url?: string;
  imageUrl?: string;
}

class SocialShareService {
  /**
   * Share content using native share dialog
   */
  async share(content: ShareContent): Promise<void> {
    try {
      const shareMessage = `${content.title}\n\n${content.message}${content.url ? `\n\n${content.url}` : ''}`;
      
      if (Platform.OS === 'web') {
        // Web sharing API
        if (navigator.share) {
          await navigator.share({
            title: content.title,
            text: content.message,
            url: content.url,
          });
        } else {
          // Fallback: copy to clipboard
          await navigator.clipboard.writeText(shareMessage);
          Alert.alert('Copied', 'Content copied to clipboard');
        }
      } else {
        // Native sharing
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          // For text sharing, we'll use a different approach
          // Since Sharing.shareAsync requires a file, we'll use Linking for URLs
          if (content.url) {
            await Linking.openURL(`mailto:?subject=${encodeURIComponent(content.title)}&body=${encodeURIComponent(shareMessage)}`);
          } else {
            Alert.alert('Share', shareMessage);
          }
        }
      }
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Failed to share content');
    }
  }

  /**
   * Share case details
   */
  async shareCase(caseData: {
    id: string;
    treatmentType: string;
    caseReference: string;
    status: string;
  }): Promise<void> {
    const appUrl = `hospenz-patient://case/${caseData.id}`;
    await this.share({
      title: `My Medical Case: ${caseData.treatmentType}`,
      message: `I'm managing my medical case through Hospenz.\n\nCase Reference: ${caseData.caseReference}\nStatus: ${caseData.status}`,
      url: appUrl,
    });
  }

  /**
   * Share appointment
   */
  async shareAppointment(appointmentData: {
    id: string;
    type: string;
    date: string;
    time: string;
    doctor?: { name: string };
  }): Promise<void> {
    const appUrl = `hospenz-patient://appointment/${appointmentData.id}`;
    await this.share({
      title: `Appointment: ${appointmentData.type}`,
      message: `I have an appointment scheduled:\n\nType: ${appointmentData.type}\nDate: ${new Date(appointmentData.date).toLocaleDateString()}\nTime: ${appointmentData.time}${appointmentData.doctor ? `\nDoctor: Dr. ${appointmentData.doctor.name}` : ''}`,
      url: appUrl,
    });
  }

  /**
   * Share referral code
   */
  async shareReferralCode(code: string, referralLink: string): Promise<void> {
    await this.share({
      title: 'Join Hospenz Medical Tourism',
      message: `Use my referral code ${code} to get started with medical tourism services. Get special benefits when you sign up!\n\nReferral Link: ${referralLink}`,
      url: referralLink,
    });
  }

  /**
   * Share document
   */
  async shareDocument(documentUrl: string, documentName: string): Promise<void> {
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(documentUrl, {
          mimeType: 'application/pdf',
          dialogTitle: `Share ${documentName}`,
        });
      } else {
        Alert.alert('Share', `Document: ${documentName}\nURL: ${documentUrl}`);
      }
    } catch (error) {
      console.error('Error sharing document:', error);
      Alert.alert('Error', 'Failed to share document');
    }
  }
}

export const socialShareService = new SocialShareService();
