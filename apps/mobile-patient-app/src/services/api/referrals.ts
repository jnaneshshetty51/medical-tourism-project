/**
 * Patient App - Referrals API Service
 */

import apiClient from './client';

export interface Referral {
  id: string;
  code: string;
  referralLink: string;
  totalReferrals: number;
  activeReferrals: number;
  rewards: {
    totalEarned: number;
    pending: number;
    redeemed: number;
  };
  createdAt: string;
}

export interface ReferralResponse {
  referral: Referral;
}

export interface ReferralStatsResponse {
  stats: {
    totalReferrals: number;
    activeReferrals: number;
    totalRewards: number;
    pendingRewards: number;
  };
}

export const referralsService = {
  /**
   * Get patient's referral code
   */
  getMyReferral: async (): Promise<ReferralResponse> => {
    const response = await apiClient.get<ReferralResponse>('/api/patient/referrals/me');
    return response.data;
  },

  /**
   * Get referral statistics
   */
  getStats: async (): Promise<ReferralStatsResponse> => {
    const response = await apiClient.get<ReferralStatsResponse>('/api/patient/referrals/stats');
    return response.data;
  },

  /**
   * Generate referral code (if not exists)
   */
  generate: async (): Promise<ReferralResponse> => {
    const response = await apiClient.post<ReferralResponse>('/api/patient/referrals/generate');
    return response.data;
  },
};
