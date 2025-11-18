import { logger } from '../logger';

/**
 * Analytics Adapter Interface
 * Implement this to connect to analytics platforms (Mixpanel, Amplitude, Google Analytics, etc.)
 */
export interface IAnalyticsAdapter {
  trackEvent(eventName: string, properties?: Record<string, any>): Promise<void>;
  identifyUser(userId: string, traits?: Record<string, any>): Promise<void>;
  trackPageView(pageName: string, properties?: Record<string, any>): Promise<void>;
}

/**
 * Default stub implementation (logs events instead of sending)
 */
class StubAnalyticsAdapter implements IAnalyticsAdapter {
  async trackEvent(eventName: string, properties?: Record<string, any>): Promise<void> {
    logger.info('[STUB] Analytics event tracked', { eventName, properties });
    // In production: send to Mixpanel, Amplitude, etc.
  }

  async identifyUser(userId: string, traits?: Record<string, any>): Promise<void> {
    logger.info('[STUB] User identified', { userId, traits });
    // In production: identify user in analytics platform
  }

  async trackPageView(pageName: string, properties?: Record<string, any>): Promise<void> {
    logger.info('[STUB] Page view tracked', { pageName, properties });
    // In production: track page views
  }
}

// Global adapter instance (can be swapped)
export let analyticsAdapter: IAnalyticsAdapter = new StubAnalyticsAdapter();

/**
 * Set a custom analytics adapter
 */
export function setAnalyticsAdapter(adapter: IAnalyticsAdapter) {
  analyticsAdapter = adapter;
  logger.info('Analytics adapter updated');
}
