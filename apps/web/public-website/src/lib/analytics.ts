/**
 * Analytics utility functions
 */

declare global {
  interface Window {
    gtag: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string | Date,
      config?: Record<string, any>
    ) => void;
  }
}

/**
 * Track a custom event
 */
export function trackEvent(
  action: string,
  category: string,
  label?: string,
  value?: number
) {
  if (typeof window === 'undefined' || !window.gtag) {
    return;
  }

  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
}

/**
 * Track form submission
 */
export function trackFormSubmission(
  formName: string,
  formId?: string,
  success: boolean = true
) {
  trackEvent(
    success ? 'form_submit_success' : 'form_submit_error',
    'form',
    formName,
    success ? 1 : 0
  );

  // Also track as conversion if successful
  if (success) {
    trackEvent('conversion', 'form', formName);
  }
}

/**
 * Track page view
 */
export function trackPageView(pagePath: string, pageTitle?: string) {
  if (typeof window === 'undefined' || !window.gtag) {
    return;
  }

  window.gtag('config', process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '', {
    page_path: pagePath,
    page_title: pageTitle,
  });
}

/**
 * Track button click
 */
export function trackButtonClick(buttonName: string, location?: string) {
  trackEvent('click', 'button', buttonName);
  if (location) {
    trackEvent('click', 'button_location', `${buttonName}_${location}`);
  }
}

/**
 * Track link click
 */
export function trackLinkClick(linkText: string, linkUrl: string) {
  trackEvent('click', 'link', linkText);
  trackEvent('click', 'link_url', linkUrl);
}

/**
 * Track search
 */
export function trackSearch(searchTerm: string, resultsCount?: number) {
  trackEvent('search', 'site_search', searchTerm, resultsCount);
}

/**
 * Track video play
 */
export function trackVideoPlay(videoName: string, videoUrl?: string) {
  trackEvent('play', 'video', videoName);
  if (videoUrl) {
    trackEvent('play', 'video_url', videoUrl);
  }
}

/**
 * Track download
 */
export function trackDownload(fileName: string, fileType?: string) {
  trackEvent('download', 'file', fileName);
  if (fileType) {
    trackEvent('download', 'file_type', fileType);
  }
}
